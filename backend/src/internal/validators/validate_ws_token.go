package validators

import (
	"gordon-raptor/src/internal/custom_errors"
	"gordon-raptor/src/internal/domains/auth"
	"net/http"
	"strings"

	"github.com/golang-jwt/jwt/v5"
)

type WsAuthResult struct {
	Protocol string
	Claims   *auth.JwtClaims
}

var WsAuthHeaderName = "Sec-WebSocket-Protocol"

func ValidateWsToken(request *http.Request, jwtSecret []byte) (*WsAuthResult, error) {
	header := request.Header.Get(WsAuthHeaderName)
	parts := strings.Split(header, ",")

	if len(parts) < 2 {
		return nil, custom_errors.InternalErrors.MissingWsSubprotocol
	}

	protocol := strings.TrimSpace(parts[0])
	tokenString := strings.TrimSpace(parts[1])

	claims := &auth.JwtClaims{}
	token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (any, error) {
		return jwtSecret, nil
	})

	if err != nil || !token.Valid {
		return nil, custom_errors.InternalErrors.InvalidToken
	}

	return &WsAuthResult{
		Protocol: protocol,
		Claims:   claims,
	}, nil
}
