package custom_errors

import "errors"

type internalErrorsMap = struct {
	MissingWsSubprotocol error
	InvalidToken         error
	InvalidConfig        error
}

var InternalErrors = internalErrorsMap{
	MissingWsSubprotocol: errors.New("no ws subprotocol token"),
	InvalidToken:         errors.New("invalid token"),
	InvalidConfig:        errors.New("config validation failed"),
}
