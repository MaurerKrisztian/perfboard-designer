#pragma once
#ifndef HTTP_METHODS_BY_BIT
typedef enum {HTTP_DELETE, HTTP_GET, HTTP_HEAD, HTTP_POST, HTTP_PUT, HTTP_CONNECT, HTTP_OPTIONS, HTTP_TRACE, HTTP_PATCH = 28} http_method;
typedef http_method HTTPMethod;
#define HTTP_ANY (HTTPMethod)(255)
#endif
