import certifi
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

client = AsyncIOMotorClient(settings.mongo_uri, tlsCAFile=certifi.where())
db = client[settings.db_name]

users_collection = db["users"]
resumes_collection = db["resumes"]
sessions_collection = db["interview_sessions"]
reports_collection = db["reports"]