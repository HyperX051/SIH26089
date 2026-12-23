CREATE TABLE IF NOT EXISTS disputes (
    id UUID PRIMARY KEY,
    booking_id UUID NOT NULL,
    reporter_id UUID NOT NULL,
    reporter_role VARCHAR(20) NOT NULL,
    reason VARCHAR(120) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    resolution_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMPTZ
);

ALTER TABLE workers ADD COLUMN IF NOT EXISTS suspended BOOLEAN DEFAULT FALSE;
