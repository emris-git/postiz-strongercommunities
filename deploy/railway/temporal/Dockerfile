# Self-hosted Temporal server for the "temporal" Railway service.
# Used by deploy/railway/temporal.railway.toml; the orchestrator and backend
# connect to it on port 7233 over Railway's private network.
# auto-setup creates the "temporal" and "temporal_visibility" databases on the
# app's Postgres instance at first start, then registers the "default" namespace.
# Visibility uses SQL (Postgres); Elasticsearch is not used (ENABLE_ES=false).
# Database host and credentials come from Railway variables (deploy/railway.env.example).
FROM temporalio/auto-setup:1.28.1

COPY deploy/railway/temporal/dynamicconfig.yaml /etc/temporal/config/dynamicconfig/railway.yaml

# Fixed settings, kept here so the Railway service only needs the DB variables.
# BIND_ON_IP=:: listens on IPv6 and IPv4 (Railway private networking is IPv6).
# Binding on all interfaces requires an explicit broadcast address; this is a
# single-node server, so its own loopback address is the right one.
ENV DB=postgres12 \
    DB_PORT=5432 \
    ENABLE_ES=false \
    BIND_ON_IP=:: \
    TEMPORAL_BROADCAST_ADDRESS=127.0.0.1 \
    DEFAULT_NAMESPACE=default \
    DYNAMIC_CONFIG_FILE_PATH=/etc/temporal/config/dynamicconfig/railway.yaml
