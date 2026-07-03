from fastapi import HTTPException, status


class ResumeParsingError(HTTPException):
    def __init__(self, detail: str = "Failed to parse resume"):
        super().__init__(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=detail)


class SessionNotFoundError(HTTPException):
    def __init__(self, detail: str = "Interview session not found"):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=detail)


class GeminiAPIError(HTTPException):
    def __init__(self, detail: str = "AI service error"):
        super().__init__(status_code=status.HTTP_502_BAD_GATEWAY, detail=detail)
