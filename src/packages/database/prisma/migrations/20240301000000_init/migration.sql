-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS vector;

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    avatar_url TEXT,
    role VARCHAR(50) NOT NULL DEFAULT 'USER',
    email_verified TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Organizations table
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    settings JSONB NOT NULL DEFAULT '{}',
    stripe_customer_id VARCHAR(255),
    stripe_subscription_id VARCHAR(255),
    plan VARCHAR(50) NOT NULL DEFAULT 'FREE',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Organization members
CREATE TABLE org_members (
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL DEFAULT 'MEMBER',
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (organization_id, user_id)
);

-- MCP Servers table
CREATE TABLE servers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    short_description VARCHAR(280),
    
    source VARCHAR(50) NOT NULL DEFAULT 'COMMUNITY',
    registry_url TEXT,
    repository_url TEXT NOT NULL,
    homepage_url TEXT,
    
    transport VARCHAR(50) NOT NULL,
    runtime VARCHAR(50) NOT NULL,
    mcp_version VARCHAR(50) NOT NULL,
    
    package_name VARCHAR(255),
    install_command TEXT NOT NULL,
    configuration_schema JSONB NOT NULL DEFAULT '{}',
    
    categories TEXT[] DEFAULT '{}',
    capabilities JSONB DEFAULT '[]',
    
    stats JSONB NOT NULL DEFAULT '{"downloadCount":0,"installCount":0,"viewCount":0,"lastWeekDownloads":0}',
    rating JSONB NOT NULL DEFAULT '{"average":0,"count":0,"breakdown":{"1":0,"2":0,"3":0,"4":0,"5":0}}',
    
    owner_id UUID NOT NULL REFERENCES users(id),
    organization_id UUID REFERENCES organizations(id),
    
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    published_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    version VARCHAR(50) NOT NULL,
    
    -- Full-text search
    search_vector tsvector,
    
    -- Embedding for semantic search
    embedding VECTOR(384)
);

-- Reviews table
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    server_id UUID NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES users(id),
    
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    categories JSONB NOT NULL,
    
    verified BOOLEAN DEFAULT FALSE,
    version_tested VARCHAR(50),
    
    helpful_count INTEGER DEFAULT 0,
    
    status VARCHAR(50) DEFAULT 'PENDING',
    moderation_notes TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Approval workflows
CREATE TABLE approval_workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    stages JSONB NOT NULL DEFAULT '[]',
    applies_to VARCHAR(50) NOT NULL,
    custom_rules JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Server submissions
CREATE TABLE server_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    server_id UUID REFERENCES servers(id),
    organization_id UUID REFERENCES organizations(id),
    submitted_by UUID REFERENCES users(id),
    workflow_id UUID REFERENCES approval_workflows(id),
    current_stage INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'PENDING',
    decisions JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

-- Audit logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    resource_id UUID,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_servers_status ON servers(status);
CREATE INDEX idx_servers_source ON servers(source);
CREATE INDEX idx_servers_org ON servers(organization_id);
CREATE INDEX idx_servers_categories ON servers USING GIN(categories);
CREATE INDEX idx_servers_search ON servers USING GIN(search_vector);
CREATE INDEX idx_servers_embedding ON servers USING ivfflat (embedding vector_cosine_ops);

CREATE INDEX idx_reviews_server ON reviews(server_id);
CREATE INDEX idx_reviews_status ON reviews(status);

CREATE INDEX idx_audit_org ON audit_logs(organization_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at);

-- Full-text search update trigger
CREATE OR REPLACE FUNCTION update_server_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector := 
        setweight(to_tsvector('english', COALESCE(NEW.name, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.short_description, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'C') ||
        setweight(to_tsvector('english', COALESCE(array_to_string(NEW.categories, ' '), '')), 'B');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER server_search_update
    BEFORE INSERT OR UPDATE ON servers
    FOR EACH ROW
    EXECUTE FUNCTION update_server_search_vector();
