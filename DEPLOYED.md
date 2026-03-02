# Deployment Guide

This document provides step-by-step instructions for deploying the MCP Server Marketplace to production.

## 📋 Pre-Deployment Checklist

### Infrastructure Requirements

- [ ] PostgreSQL 16+ with pgvector extension
- [ ] Redis 7+
- [ ] Node.js 18+ runtime
- [ ] Domain name configured
- [ ] SSL certificates (Let's Encrypt or custom)
- [ ] GitHub account with SSH key access

### Environment Variables

Create a `.env.production` file with all required variables:

```bash
# === Database ===
DATABASE_URL="postgresql://user:password@db-host:5432/mcp_marketplace"
DIRECT_URL="postgresql://user:password@db-host:5432/mcp_marketplace"

# === Redis ===
REDIS_URL="redis://redis-host:6379"

# === JWT ===
JWT_SECRET="your-super-secret-jwt-key-min-64-chars-long-and-random"
JWT_EXPIRES_IN="7d"

# === API ===
API_URL="https://api.yourdomain.com"
API_PORT="3001"

# === Web ===
NEXT_PUBLIC_API_URL="https://api.yourdomain.com/api/v1"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"

# === Stripe (Required for payments) ===
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PUBLISHABLE_KEY="pk_live_..."

# === GitHub (Required for registry sync) ===
GITHUB_TOKEN="ghp_..."

# === Email (Required for notifications) ===
SMTP_HOST="smtp.sendgrid.net"
SMTP_PORT="587"
SMTP_USER="apikey"
SMTP_PASS="SG.xxx"
FROM_EMAIL="noreply@yourdomain.com"

# === Monitoring ===
SENTRY_DSN="https://xxx@sentry.io/xxx"
DATADOG_API_KEY="xxx"

# === MCP Gateway ===
MCP_MARKETPLACE_API_URL="https://api.yourdomain.com/api/v1"
MCP_MARKETPLACE_API_KEY="your-secure-api-key"
```

## 🚀 Deployment Options

### Option 1: Docker Compose (Recommended for Single Server)

#### 1. Server Setup

```bash
# Provision a server (Ubuntu 22.04 LTS recommended)
# Minimum specs: 2 vCPU, 4GB RAM, 50GB SSD

# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo apt install docker-compose-plugin

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install pnpm
npm install -g pnpm
```

#### 2. Application Deployment

```bash
# Clone repository
git clone https://github.com/eli5/mcp-marketplace.git
cd mcp-marketplace

# Copy production environment
cp .env.example .env.production
# Edit .env.production with your values

# Build and start services
docker-compose -f docker-compose.prod.yml up -d

# Run migrations
docker-compose -f docker-compose.prod.yml exec api pnpm db:migrate

# Seed initial data
docker-compose -f docker-compose.prod.yml exec api pnpm db:seed
```

#### 3. SSL Configuration (Let's Encrypt)

```bash
# Install certbot
sudo apt install certbot

# Obtain certificates
sudo certbot certonly --standalone -d yourdomain.com -d api.yourdomain.com

# Update docker-compose.prod.yml to mount certificates
```

### Option 2: Kubernetes (Recommended for High Availability)

#### 1. Cluster Setup

```bash
# Create cluster (using EKS, GKE, or AKS)
# Example with eksctl:
eksctl create cluster --name mcp-marketplace --region us-west-2

# Install ingress-nginx
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.2/deploy/static/provider/cloud/deploy.yaml

# Install cert-manager
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml
```

#### 2. Deploy Application

```bash
# Create namespace
kubectl create namespace mcp-marketplace

# Create secrets
kubectl create secret generic app-secrets \
  --from-env-file=.env.production \
  -n mcp-marketplace

# Apply manifests
kubectl apply -f k8s/

# Verify deployment
kubectl get pods -n mcp-marketplace
```

### Option 3: Vercel + Railway (Serverless)

#### 1. Web Frontend (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

#### 2. API + Database (Railway)

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login and deploy
railway login
railway link
railway up
```

## 🔧 Post-Deployment Configuration

### 1. Database Setup

```bash
# Connect to database
psql $DATABASE_URL

# Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

# Verify extensions
\dx
```

### 2. Registry Sync Setup

```bash
# Set up cron job for registry sync
# Add to crontab:
0 */6 * * * curl -X POST https://api.yourdomain.com/api/v1/admin/sync-registry -H "Authorization: Bearer $ADMIN_TOKEN"
```

### 3. Monitoring Setup

#### Sentry

```bash
# Add Sentry DSN to environment variables
# Errors will be automatically tracked
```

#### Health Checks

```bash
# API health check
curl https://api.yourdomain.com/health

# Web health check
curl https://yourdomain.com/api/health
```

## 🔄 CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: 'pnpm'
      - run: pnpm install
      - run: pnpm test
      - run: pnpm build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to production
        run: |
          # Add your deployment commands here
          echo "Deploying to production..."
```

## 📊 Monitoring & Alerting

### Key Metrics to Monitor

| Metric | Warning | Critical |
|--------|---------|----------|
| API Response Time | >500ms | >1000ms |
| Error Rate | >1% | >5% |
| Database Connections | >80% | >95% |
| CPU Usage | >70% | >90% |
| Memory Usage | >80% | >95% |
| Disk Usage | >80% | >95% |

### Log Aggregation

```bash
# View logs
docker-compose -f docker-compose.prod.yml logs -f api
docker-compose -f docker-compose.prod.yml logs -f web

# Or with kubectl
kubectl logs -f deployment/api -n mcp-marketplace
```

## 🛡️ Security Checklist

- [ ] All secrets stored in environment variables (not in code)
- [ ] Database passwords are strong and rotated regularly
- [ ] JWT secrets are at least 64 characters
- [ ] API rate limiting is enabled
- [ ] CORS is properly configured
- [ ] SSL/TLS certificates are valid and auto-renew
- [ ] Security headers are configured (HSTS, CSP, etc.)
- [ ] Dependency vulnerabilities are scanned (npm audit)
- [ ] Container images are scanned for vulnerabilities
- [ ] Database backups are encrypted
- [ ] Access logs are retained for audit purposes

## 🗄️ Backup Strategy

### Database Backups

```bash
# Automated daily backups
# Add to crontab:
0 2 * * * pg_dump $DATABASE_URL | gzip > /backups/mcp-marketplace-$(date +%Y%m%d).sql.gz

# Retain last 30 days
0 3 * * * find /backups -name "mcp-marketplace-*.sql.gz" -mtime +30 -delete
```

### Redis Backups

```bash
# Enable Redis persistence in redis.conf
save 900 1
save 300 10
save 60 10000
```

## 🚨 Troubleshooting

### Common Issues

#### Database Connection Failed

```bash
# Check database is running
docker-compose -f docker-compose.prod.yml ps postgres

# Check connection string
psql $DATABASE_URL

# Check logs
docker-compose -f docker-compose.prod.yml logs postgres
```

#### Build Failures

```bash
# Clear caches
pnpm clean
rm -rf node_modules
pnpm install
pnpm build
```

#### Migration Failures

```bash
# Reset database (WARNING: Destructive!)
pnpm db:reset

# Or fix specific migration
pnpm db:migrate:resolve
```

## 📈 Scaling Guide

### Horizontal Scaling

```bash
# Scale API instances
docker-compose -f docker-compose.prod.yml up -d --scale api=3

# Or with Kubernetes
kubectl scale deployment api --replicas=3 -n mcp-marketplace
```

### Database Scaling

- Read replicas for query-heavy workloads
- Connection pooling (PgBouncer)
- Partitioning for large tables

### CDN Setup

```bash
# Cloudflare configuration
# 1. Add domain to Cloudflare
# 2. Enable caching for static assets
# 3. Configure page rules for API routes (no cache)
```

## 📝 Maintenance Windows

### Regular Maintenance Tasks

| Task | Frequency | Command |
|------|-----------|---------|
| Update dependencies | Weekly | `pnpm update` |
| Security patches | As needed | `pnpm audit fix` |
| Database cleanup | Monthly | `pnpm db:cleanup` |
| Log rotation | Daily | `logrotate` |
| Certificate renewal | Auto | `certbot renew` |
| Backup verification | Weekly | Manual check |

## 🎯 Success Criteria

Before considering deployment complete, verify:

- [ ] All health checks pass
- [ ] API responds within 200ms (p95)
- [ ] Web pages load within 1s (p95)
- [ ] Database migrations run successfully
- [ ] Registry sync works
- [ ] Search returns results
- [ ] MCP Gateway responds to tool calls
- [ ] SSL certificates are valid
- [ ] Monitoring dashboards are accessible
- [ ] Backup/restore tested
- [ ] Rollback plan documented

## 📞 Support

For deployment assistance:
- **Issues**: [GitHub Issues](https://github.com/eli5/mcp-marketplace/issues)
- **Email**: devops@eli5.dev
- **Emergency**: +1-XXX-XXX-XXXX

---

Last Updated: 2026-03-02
Version: 1.0.0
