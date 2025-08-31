-- Create the database
CREATE DATABASE splitwise_db;

-- Connect to the database
\c splitwise_db;

-- ---------------------------
-- Table: users
-- ---------------------------
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name TEXT,
    email TEXT NOT NULL UNIQUE,
    password TEXT,
    avatar TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------------------------
-- Table: groups
-- ---------------------------
CREATE TABLE groups (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    avatar TEXT,
    created_by BIGINT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ---------------------------
-- Table: group_members
-- ---------------------------
CREATE TABLE group_members (
    group_id BIGINT NOT NULL,
    member_id BIGINT NOT NULL,
    PRIMARY KEY (group_id, member_id),
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
    FOREIGN KEY (member_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ---------------------------
-- Table: user_friends
-- ---------------------------
CREATE TABLE user_friends (
    user_id BIGINT NOT NULL,
    friend_id BIGINT NOT NULL,
    PRIMARY KEY (user_id, friend_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (friend_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ---------------------------
-- Table: user_groups
-- ---------------------------
CREATE TABLE user_groups (
    user_id BIGINT NOT NULL,
    group_id BIGINT NOT NULL,
    PRIMARY KEY (user_id, group_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
);

-- ---------------------------
-- Table: settlements
-- ---------------------------
CREATE TABLE settlements (
    id BIGSERIAL PRIMARY KEY,
    payer_id BIGINT NOT NULL,
    payee_id BIGINT NOT NULL,
    amount NUMERIC(19,4) NOT NULL,
    group_id BIGINT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (payer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (payee_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE SET NULL
);

-- ---------------------------
-- Table: expenses
-- ---------------------------
CREATE TABLE expenses (
    id BIGSERIAL PRIMARY KEY,
    description TEXT,
    amount NUMERIC(19,4) NOT NULL,
    category TEXT,
    paid_by BIGINT NOT NULL,
    group_id BIGINT,
    expense_date DATE,
    is_settled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (paid_by) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE SET NULL
);

-- ---------------------------
-- Table: expense_split_between
-- ---------------------------
CREATE TABLE expense_split_between (
    expense_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    PRIMARY KEY (expense_id, user_id),
    FOREIGN KEY (expense_id) REFERENCES expenses(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ---------------------------
-- Table: expense_splits
-- ---------------------------
CREATE TABLE expense_splits (
    expense_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    amount NUMERIC(19,4) NOT NULL,
    PRIMARY KEY (expense_id, user_id),
    FOREIGN KEY (expense_id) REFERENCES expenses(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ---------------------------
-- Indexes
-- ---------------------------
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_groups_created_by ON groups(created_by);
CREATE INDEX idx_group_members_user ON group_members(member_id);
CREATE INDEX idx_settlements_payer_id ON settlements(payer_id);
CREATE INDEX idx_settlements_payee_id ON settlements(payee_id);
CREATE INDEX idx_settlements_group_id ON settlements(group_id);
CREATE INDEX idx_expenses_paid_by ON expenses(paid_by);
CREATE INDEX idx_expenses_group_id ON expenses(group_id);
CREATE INDEX idx_expenses_expense_date ON expenses(expense_date);
CREATE INDEX idx_expense_split_between_user ON expense_split_between(user_id);
CREATE INDEX idx_expense_splits_user ON expense_splits(user_id);


INSERT INTO users (name, email, password, avatar)
VALUES
  ('Alice', 'alice@example.com', 'password123', 'https://avatar.example.com/alice.png'),
  ('Bob', 'bob@example.com', 'password456', 'https://avatar.example.com/bob.png');

-- Assuming Alice has ID 1 and Bob has ID 2
INSERT INTO user_friends (user_id, friend_id)
VALUES
  (1, 2),
  (2, 1);  -- friendship is bidirectional

INSERT INTO groups (name, description, avatar, created_by)
VALUES
  ('Trip to Goa', 'Expenses for Goa trip', 'https://group-avatar.example.com/goa-trip.png', 1);
-- Assuming the group ID is 1, and Alice (1) and Bob (2) are members
INSERT INTO group_members (group_id, member_id)
VALUES
  (1, 1),
  (1, 2);
INSERT INTO expenses (description, amount, category, paid_by, group_id, expense_date)
VALUES
  ('Hotel Booking', 5000.00, 'Lodging', 1, 1, '2025-08-15');
-- Split between Alice (1) and Bob (2) for the expense with ID 1
INSERT INTO expense_split_between (expense_id, user_id)
VALUES
  (1, 1),
  (1, 2);
-- Each pays 2500.00
INSERT INTO expense_splits (expense_id, user_id, amount)
VALUES
  (1, 1, 2500.00),
  (1, 2, 2500.00);

-- ---------------------------
-- Triggers for auto-update of updated_at
-- ---------------------------
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers
CREATE TRIGGER trigger_update_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER trigger_update_groups_updated_at
BEFORE UPDATE ON groups
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER trigger_update_expenses_updated_at
BEFORE UPDATE ON expenses
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();
