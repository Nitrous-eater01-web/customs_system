from fastapi import FastAPI

app = FastAPI(title="Ops Service")


@app.get("/test-ui")
def serve_ui() -> str:
    return "<html><body><h1>V.I.N.C.E. Dashboard</h1><p>Server is working!</p></body></html>"
