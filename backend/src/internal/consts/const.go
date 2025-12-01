package consts

var CollectionNames = map[string]string{
	"migrations": "migrations",
	"recipes":    "recipes",
	"users":      "users",
}

type WsMessageType string

const (
	Text  WsMessageType = "text"
)