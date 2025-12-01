package ai

import (
	"fmt"
)

type MockElevenLabsProvider struct{
	counter int
}

func NewMockElevenLabsProvider() *MockElevenLabsProvider {
	return &MockElevenLabsProvider{
		counter: 0,
	}
}

func (p *MockElevenLabsProvider) StreamTTS(userMessages <-chan []byte, aiResponses chan<- TextToSpeechResponse) error {
	for msg := range userMessages {
		fmt.Printf("[MOCK] received from FE: %s\n", string(msg))

		response := TextToSpeechResponse{
			Type: "ai_text",
			Text: fmt.Sprintf("hello world %d", p.counter),
		}
		p.counter += 1

		aiResponses <- response
	}

	close(aiResponses)
	fmt.Println("[MOCK] stream closed")

	return nil
}
