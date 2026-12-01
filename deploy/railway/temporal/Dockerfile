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
# SKIP_ADD_CUSTOM_SEARCH_ATTRIBUTES=true: Temporal's SQL (Postgres) visibility allows
# only 3 Text search attributes per namespace. auto-setup pre-creates two
# (CustomStringField, CustomTextField), which leaves one slot, but the backend
# registers two Text attributes (organizationId, postId) and fails with "cannot have
# more than 3 search attribute of type Text". Skipping the pre-created ones frees the
# slots (Elasticsearch, which upstream uses, has no such limit). On a server that was
# already created, remove them once: see "Temporal search attributes" in deploy/README.md.
ENV DB=postgres12 \
    DB_PORT=5432 \
    ENABLE_ES=false \
    SKIP_ADD_CUSTOM_SEARCH_ATTRIBUTES=true \
    BIND_ON_IP=:: \
    TEMPORAL_BROADCAST_ADDRESS=127.0.0.1 \
    DEFAULT_NAMESPACE=default \
    DYNAMIC_CONFIG_FILE_PATH=/etc/temporal/config/dynamicconfig/railway.yaml
