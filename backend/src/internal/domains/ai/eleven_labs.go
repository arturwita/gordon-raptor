package ai

import (
	"encoding/json"
	"gordon-raptor/src/internal/config"
	"log"
	"net/http"

	"github.com/gorilla/websocket"
)

type ElevenLabsProvider struct {
	ApiKey string
	ApiURL string
}

func NewElevenLabsProvider(config *config.AppConfig) *ElevenLabsProvider {
	return &ElevenLabsProvider{
		ApiKey: config.ElevenLabsApiKey,
		ApiURL: config.ElevenLabsApiUrl,
	}
}

type TextToSpeechResponse struct {
	Type string `json:"type"`
	Text string `json:"text,omitempty"`
	Raw  json.RawMessage
}

func (provider *ElevenLabsProvider) StreamTTS(userMessages <-chan []byte, aiResponses chan<- TextToSpeechResponse) error {
	dialer := websocket.DefaultDialer

	conn, _, err := dialer.Dial(
		provider.ApiURL,
		http.Header{
			"Authorization": []string{"Bearer " + provider.ApiKey},
		},
	)
	if err != nil {
		return err
	}
	defer conn.Close()

	go func() {
		for {
			_, msg, err := conn.ReadMessage()
			if err != nil {
				log.Println("[ElevenLabs] read error:", err)
				close(aiResponses)
				return
			}

			var event map[string]any
			json.Unmarshal(msg, &event)

			resp := TextToSpeechResponse{
				Raw: msg,
			}

			if evtType, ok := event["type"].(string); ok {
				resp.Type = evtType
			}
			if text, ok := event["text"].(string); ok {
				resp.Text = text
			}

			aiResponses <- resp
		}
	}()

	for userMsg := range userMessages {
		err := conn.WriteMessage(websocket.TextMessage, userMsg)
		if err != nil {
			log.Println("[ElevenLabs] write error:", err)
			return err
		}
	}

	return nil
}
