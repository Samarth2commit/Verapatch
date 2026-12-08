# Offline Runner & Scanner Images

These Dockerfiles build the immutable, offline images expected by `backend/app/runner.py` and `backend/app/scanner_checks.py`.

## Build and Pin Digests

```powershell
docker build -f demo/docker/Dockerfile.runner -t verapatch-runner:local demo/docker
docker build -f demo/docker/Dockerfile.semgrep -t verapatch-semgrep:local demo/docker
docker build -f demo/docker/Dockerfile.trivy -t verapatch-trivy:local demo/docker
```

Inspect each image's `Id` (`sha256:...`) and configure the environment before starting the backend:

```powershell
$env:VERAPATCH_RUNNER_IMAGE = (docker image inspect --format '{{.Id}}' verapatch-runner:local)
$env:VERAPATCH_SEMGREP_IMAGE = (docker image inspect --format '{{.Id}}' verapatch-semgrep:local)
$env:VERAPATCH_TRIVY_IMAGE = (docker image inspect --format '{{.Id}}' verapatch-trivy:local)
```
