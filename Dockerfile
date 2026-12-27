# Development image. The code and node_modules are mounted by compose.yaml.
FROM node:24-bookworm-slim

# Prisma's migration engine needs OpenSSL, which the slim image leaves out
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*

# New volumes copy the owner of these folders, so the node user can write to them
WORKDIR /app
RUN mkdir node_modules .next && chown -R node:node /app

USER node
CMD ["sh", "docker/start.sh"]
