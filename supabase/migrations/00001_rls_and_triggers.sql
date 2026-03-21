-- ============================================================================
-- Migration: 00001_rls_and_triggers.sql
-- Description: Enable Row Level Security, create RLS policies, helper
--              functions, and auto-provisioning triggers for the
--              Portal Netzer Finance database.
-- ============================================================================

-- ============================================================================
-- 1. ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- ============================================================================

ALTER TABLE public.profiles                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_logs             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investors               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operations              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rating_histories        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investments             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contracts               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_movements     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profitability_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications           ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 2. HELPER FUNCTION: get_user_role()
--    Returns the role string for the currently authenticated user.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================================
-- 3. HELPER FUNCTION: is_staff()
--    Returns TRUE when the current user holds an administrative role
--    (ADMIN_MASTER, DIRECTOR, or OPERATIONS).
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
    AND role IN ('ADMIN_MASTER', 'DIRECTOR', 'OPERATIONS')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================================
-- 4. RLS POLICIES
-- ============================================================================

-- --------------------------------------------------------------------------
-- 4.1  profiles
-- --------------------------------------------------------------------------

-- Staff: full access
CREATE POLICY profiles_staff_select ON public.profiles
  FOR SELECT USING (public.is_staff());

CREATE POLICY profiles_staff_insert ON public.profiles
  FOR INSERT WITH CHECK (public.is_staff());

CREATE POLICY profiles_staff_update ON public.profiles
  FOR UPDATE USING (public.is_staff());

CREATE POLICY profiles_staff_delete ON public.profiles
  FOR DELETE USING (public.is_staff());

-- Investor: read own profile
CREATE POLICY profiles_investor_select ON public.profiles
  FOR SELECT USING (id = auth.uid());

-- Investor: update own profile (row-level; field-level restriction enforced at app layer)
CREATE POLICY profiles_investor_update ON public.profiles
  FOR UPDATE USING (id = auth.uid());

-- --------------------------------------------------------------------------
-- 4.2  investors
-- --------------------------------------------------------------------------

-- Staff: full access
CREATE POLICY investors_staff_select ON public.investors
  FOR SELECT USING (public.is_staff());

CREATE POLICY investors_staff_insert ON public.investors
  FOR INSERT WITH CHECK (public.is_staff());

CREATE POLICY investors_staff_update ON public.investors
  FOR UPDATE USING (public.is_staff());

CREATE POLICY investors_staff_delete ON public.investors
  FOR DELETE USING (public.is_staff());

-- Investor: read own record
CREATE POLICY investors_investor_select ON public.investors
  FOR SELECT USING (profile_id = auth.uid());

-- --------------------------------------------------------------------------
-- 4.3  operations
-- --------------------------------------------------------------------------

-- Staff: full access
CREATE POLICY operations_staff_select ON public.operations
  FOR SELECT USING (public.is_staff());

CREATE POLICY operations_staff_insert ON public.operations
  FOR INSERT WITH CHECK (public.is_staff());

CREATE POLICY operations_staff_update ON public.operations
  FOR UPDATE USING (public.is_staff());

CREATE POLICY operations_staff_delete ON public.operations
  FOR DELETE USING (public.is_staff());

-- Investor: see only operations where they hold an investment
CREATE POLICY operations_investor_select ON public.operations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.investments inv
      JOIN public.investors i ON i.id = inv.investor_id
      WHERE inv.operation_id = operations.id
        AND i.profile_id = auth.uid()
    )
  );

-- --------------------------------------------------------------------------
-- 4.4  investments
-- --------------------------------------------------------------------------

-- Staff: full access
CREATE POLICY investments_staff_select ON public.investments
  FOR SELECT USING (public.is_staff());

CREATE POLICY investments_staff_insert ON public.investments
  FOR INSERT WITH CHECK (public.is_staff());

CREATE POLICY investments_staff_update ON public.investments
  FOR UPDATE USING (public.is_staff());

CREATE POLICY investments_staff_delete ON public.investments
  FOR DELETE USING (public.is_staff());

-- Investor: read own investments
CREATE POLICY investments_investor_select ON public.investments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.investors i
      WHERE i.id = investments.investor_id
        AND i.profile_id = auth.uid()
    )
  );

-- --------------------------------------------------------------------------
-- 4.5  contracts
-- --------------------------------------------------------------------------

-- Staff: full access
CREATE POLICY contracts_staff_select ON public.contracts
  FOR SELECT USING (public.is_staff());

CREATE POLICY contracts_staff_insert ON public.contracts
  FOR INSERT WITH CHECK (public.is_staff());

CREATE POLICY contracts_staff_update ON public.contracts
  FOR UPDATE USING (public.is_staff());

CREATE POLICY contracts_staff_delete ON public.contracts
  FOR DELETE USING (public.is_staff());

-- Investor: read contracts linked to their investments
CREATE POLICY contracts_investor_select ON public.contracts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.investments inv
      JOIN public.investors i ON i.id = inv.investor_id
      WHERE inv.id = contracts.investment_id
        AND i.profile_id = auth.uid()
    )
  );

-- --------------------------------------------------------------------------
-- 4.6  documents
-- --------------------------------------------------------------------------

-- Staff: full access
CREATE POLICY documents_staff_select ON public.documents
  FOR SELECT USING (public.is_staff());

CREATE POLICY documents_staff_insert ON public.documents
  FOR INSERT WITH CHECK (public.is_staff());

CREATE POLICY documents_staff_update ON public.documents
  FOR UPDATE USING (public.is_staff());

CREATE POLICY documents_staff_delete ON public.documents
  FOR DELETE USING (public.is_staff());

-- Investor: read documents linked to their investor profile or their operations
CREATE POLICY documents_investor_select ON public.documents
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.investors i
      WHERE i.id = documents.investor_id
        AND i.profile_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.investments inv
      JOIN public.investors i ON i.id = inv.investor_id
      WHERE inv.operation_id = documents.operation_id
        AND i.profile_id = auth.uid()
    )
  );

-- --------------------------------------------------------------------------
-- 4.7  financial_movements
-- --------------------------------------------------------------------------

-- Staff: full access
CREATE POLICY financial_movements_staff_select ON public.financial_movements
  FOR SELECT USING (public.is_staff());

CREATE POLICY financial_movements_staff_insert ON public.financial_movements
  FOR INSERT WITH CHECK (public.is_staff());

CREATE POLICY financial_movements_staff_update ON public.financial_movements
  FOR UPDATE USING (public.is_staff());

CREATE POLICY financial_movements_staff_delete ON public.financial_movements
  FOR DELETE USING (public.is_staff());

-- Investor: read movements linked to their investments
CREATE POLICY financial_movements_investor_select ON public.financial_movements
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.investments inv
      JOIN public.investors i ON i.id = inv.investor_id
      WHERE inv.id = financial_movements.investment_id
        AND i.profile_id = auth.uid()
    )
  );

-- --------------------------------------------------------------------------
-- 4.8  notifications
-- --------------------------------------------------------------------------

-- Staff: full access
CREATE POLICY notifications_staff_select ON public.notifications
  FOR SELECT USING (public.is_staff());

CREATE POLICY notifications_staff_insert ON public.notifications
  FOR INSERT WITH CHECK (public.is_staff());

CREATE POLICY notifications_staff_update ON public.notifications
  FOR UPDATE USING (public.is_staff());

CREATE POLICY notifications_staff_delete ON public.notifications
  FOR DELETE USING (public.is_staff());

-- All users: read own notifications
CREATE POLICY notifications_user_select ON public.notifications
  FOR SELECT USING (user_id = auth.uid());

-- All users: update own notifications (e.g. mark as read)
CREATE POLICY notifications_user_update ON public.notifications
  FOR UPDATE USING (user_id = auth.uid());

-- --------------------------------------------------------------------------
-- 4.9  profitability_snapshots
-- --------------------------------------------------------------------------

-- All authenticated users can read (public benchmark data)
CREATE POLICY profitability_snapshots_authenticated_select ON public.profitability_snapshots
  FOR SELECT USING (auth.role() = 'authenticated');

-- Only staff can insert
CREATE POLICY profitability_snapshots_staff_insert ON public.profitability_snapshots
  FOR INSERT WITH CHECK (public.is_staff());

-- Only staff can update
CREATE POLICY profitability_snapshots_staff_update ON public.profitability_snapshots
  FOR UPDATE USING (public.is_staff());

-- --------------------------------------------------------------------------
-- 4.10  access_logs
-- --------------------------------------------------------------------------

-- Only staff can read
CREATE POLICY access_logs_staff_select ON public.access_logs
  FOR SELECT USING (public.is_staff());

-- Insert allowed for service role operations (no RLS check -- bypassed by service role)
-- We also allow authenticated inserts so the app can log access events.
CREATE POLICY access_logs_insert ON public.access_logs
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- --------------------------------------------------------------------------
-- 4.11  audit_logs
-- --------------------------------------------------------------------------

-- Only staff can read
CREATE POLICY audit_logs_staff_select ON public.audit_logs
  FOR SELECT USING (public.is_staff());

-- Insert allowed for service role operations
CREATE POLICY audit_logs_insert ON public.audit_logs
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- --------------------------------------------------------------------------
-- 4.12  rating_histories
-- --------------------------------------------------------------------------

-- Staff: full access
CREATE POLICY rating_histories_staff_select ON public.rating_histories
  FOR SELECT USING (public.is_staff());

CREATE POLICY rating_histories_staff_insert ON public.rating_histories
  FOR INSERT WITH CHECK (public.is_staff());

CREATE POLICY rating_histories_staff_update ON public.rating_histories
  FOR UPDATE USING (public.is_staff());

CREATE POLICY rating_histories_staff_delete ON public.rating_histories
  FOR DELETE USING (public.is_staff());

-- Investor: read rating histories for operations they are invested in
CREATE POLICY rating_histories_investor_select ON public.rating_histories
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.investments inv
      JOIN public.investors i ON i.id = inv.investor_id
      WHERE inv.operation_id = rating_histories.operation_id
        AND i.profile_id = auth.uid()
    )
  );

-- ============================================================================
-- 5. TRIGGER: Auto-create profile on auth.users insert
--    When a new user signs up via Supabase Auth, a corresponding row in
--    public.profiles is created automatically. The role defaults to INVESTOR
--    unless overridden in raw_user_meta_data.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, role, status)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'INVESTOR'),
    'ACTIVE'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 6. TRIGGER: Auto-create investor record when an INVESTOR profile is created
--    Ensures every profile with role = 'INVESTOR' gets a matching row in
--    public.investors with sensible defaults and KYC status set to PENDING.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_investor_profile()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.role = 'INVESTOR' THEN
    INSERT INTO public.investors (id, profile_id, cpf_cnpj, investor_profile, kyc_status)
    VALUES (
      gen_random_uuid(),
      NEW.id,
      COALESCE(
        (SELECT raw_user_meta_data->>'cpf_cnpj' FROM auth.users WHERE id = NEW.id),
        ''
      ),
      'MODERATE',
      'PENDING'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_investor_profile_created ON public.profiles;

CREATE TRIGGER on_investor_profile_created
  AFTER INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_investor_profile();
