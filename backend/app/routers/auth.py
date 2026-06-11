from fastapi import APIRouter, HTTPException
from app.models.user import UserCreate, UserLogin
from app.utils.auth import hash_password, verify_password
from app.utils.mongodb import get_db
from app.core.security import create_access_token

router = APIRouter(prefix="/api/auth", tags=["auth"])


# ✅ SIGNUP
@router.post("/signup")
async def signup(user: UserCreate):
    db = get_db()

    # check if user already exists
    existing = await db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="User already exists")

    # hash password
    hashed_pw = hash_password(user.password)

    user_dict = {
        "name": user.name,
        "email": user.email,
        "hashed_password": hashed_pw,
    }

    result = await db.users.insert_one(user_dict)

    return {
        "message": "User created successfully",
        "user_id": str(result.inserted_id),
        "email": user.email
    }


# ✅ LOGIN WITH JWT
@router.post("/login")
async def login(user: UserLogin):
    db = get_db()

    db_user = await db.users.find_one({"email": user.email})

    # user not found
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    # wrong password
    if not verify_password(user.password, db_user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid password")

    token = create_access_token(
        subject_email=db_user["email"],
        user_id=str(db_user["_id"]),
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(db_user["_id"]),
            "name": db_user["name"],
            "email": db_user["email"]
        }
    }