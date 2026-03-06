import os
import uvicorn
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

app = FastAPI(title="DiffDx Builder - Radiology Differential Diagnosis")

static_dir = os.path.join(os.path.dirname(__file__), "static")
app.mount("/static", StaticFiles(directory=static_dir), name="static")

@app.get("/")
async def root():
    return FileResponse(os.path.join(static_dir, "index.html"))

PORT = int(os.environ.get("PORT", 8600))

def run():
    uvicorn.run("diffdx.main:app", host="0.0.0.0", port=PORT, reload=False)

if __name__ == "__main__":
    run()
