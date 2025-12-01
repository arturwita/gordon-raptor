package recipes

import (
	"encoding/json"
	"fmt"
	"gordon-raptor/src/internal/config"
	"gordon-raptor/src/internal/contracts"
	"gordon-raptor/src/internal/domains/ai"
	"gordon-raptor/src/internal/validators"
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
)

func NewCookRecipeHandler(upgrader websocket.Upgrader, provider *ai.MockElevenLabsProvider, config *config.AppConfig) gin.HandlerFunc {
	return func(context *gin.Context) {
		authResult, err := validators.ValidateWsToken(context.Request, config.JwtSecret)
		if err != nil {
			context.Writer.WriteHeader(http.StatusUnauthorized)
			return
		}

		writer := context.Writer
		request := context.Request

		clientConn, err := upgrader.Upgrade(writer, request, http.Header{
			validators.WsAuthHeaderName: []string{authResult.Protocol},
		})
		if err != nil {
			fmt.Println("ws upgrade error:", err)
			return
		}
		defer clientConn.Close()

		userMessages := make(chan []byte)
		aiResponses := make(chan ai.TextToSpeechResponse)

		go func() {
			err := provider.StreamTTS(userMessages, aiResponses)
			if err != nil {
				fmt.Println("elevenlabs stream error:", err)
			}
			close(aiResponses)
		}()

		go func() {
			for {
				_, msg, err := clientConn.ReadMessage()
				if err != nil {
					log.Println("client read error:", err)
					close(userMessages)
					return
				}
				userMessages <- msg
			}
		}()

		for resp := range aiResponses {
			out, _ := json.Marshal(contracts.CookingInstructionWsResponseDto{
				Type: "text",
				Text: resp.Text,
			})
			clientConn.WriteMessage(websocket.TextMessage, out)
		}

	}
}
