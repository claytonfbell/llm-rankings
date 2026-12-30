---
description: Build the llm-model-rankings Docker image and deploy it to the webserver (llmrankings.claybell.net)
---

Deploy the app to production. This replaces the running container on the webserver, so confirm first.

## 1. Confirm

Before running anything, tell me what will happen and ask me to confirm:

- the image is built locally for `linux/amd64`, smoke-tested, and copied to the `webserver` SSH alias
- the container `llm-model-rankings` on `webserver` is replaced, serving `127.0.0.1:3002`
- the public site at `https://llmrankings.claybell.net` picks up the new build

Continue only after I approve. If I haven't approved, stop.

## 2. Check the prerequisites

- Docker Desktop is running (`docker info` succeeds). If not, ask me to start it.
- `ssh webserver true` succeeds. If it fails, the ssh-vault may be locked. Ask me to unlock it.

## 3. Deploy

From the repo root, run:

```
./deploy.sh
```

The script builds the image, runs a smoke test on `127.0.0.1:3998`, and stops if the check fails. It does not touch nginx.

## 4. Report

Reply with:

- whether the build and smoke test passed
- the remote verification line (`responds on :3002`)
- the live URL: https://llmrankings.claybell.net

If the smoke test fails, show the container log lines it prints and do not retry without my approval.

Note: the rankings snapshot is baked into the image. To publish new data, run `/update-rankings` first, then `/deploy`.
