-- Database migration for Services, Shop, and Freelancer Tools

-- Services/Gigs Table
CREATE TABLE IF NOT EXISTS services (
    service_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    seller_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    delivery_time INTEGER NOT NULL, -- in days
    category VARCHAR(100) NOT NULL,
    skills TEXT[],
    rating DECIMAL(3, 2) DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    image_url VARCHAR(500),
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'paused', 'deleted')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Service Orders (for gig purchases)
CREATE TABLE IF NOT EXISTS service_orders (
    order_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id uuid REFERENCES services(service_id) ON DELETE SET NULL,
    buyer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Shop Products Table
CREATE TABLE IF NOT EXISTS products (
    product_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    seller_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    file_url VARCHAR(500), -- downloadable digital product
    image_url VARCHAR(500),
    category VARCHAR(100),
    sales_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product Orders
CREATE TABLE IF NOT EXISTS product_orders (
    order_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id uuid REFERENCES products(product_id) ON DELETE SET NULL,
    buyer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'completed', -- digital product order is usually instant
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Freelancer Bookmarks
CREATE TABLE IF NOT EXISTS freelancer_bookmarks (
    bookmark_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    project_id uuid REFERENCES projects(project_id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, project_id)
);

-- Freelancer Tasklists
CREATE TABLE IF NOT EXISTS freelancer_tasklists (
    task_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    is_completed BOOLEAN DEFAULT FALSE,
    due_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Freelancer Custom Lists
CREATE TABLE IF NOT EXISTS freelancer_lists (
    list_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    items JSONB DEFAULT '[]'::jsonb, -- array of objects or strings (e.g. project_ids)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Freelancer Feedbacks
CREATE TABLE IF NOT EXISTS freelancer_feedbacks (
    feedback_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
