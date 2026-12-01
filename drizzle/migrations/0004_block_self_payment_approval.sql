CREATE OR REPLACE FUNCTION public.prevent_self_payment_approval()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND auth.uid() = OLD.user_id AND (
    NEW.payment_status IS DISTINCT FROM OLD.payment_status
    OR (NEW.status IS DISTINCT FROM OLD.status AND NEW.status IN ('confirmed','paid','shipped','delivered'))
  ) THEN
    RAISE EXCEPTION 'No puedes aprobar el pago de tu propio pedido';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS prevent_self_payment_approval ON public.orders;
CREATE TRIGGER prevent_self_payment_approval BEFORE UPDATE ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.prevent_self_payment_approval();

CREATE OR REPLACE FUNCTION public.prevent_self_receipt_review()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND auth.uid() = OLD.user_id AND NEW.status IS DISTINCT FROM OLD.status THEN
    RAISE EXCEPTION 'No puedes revisar tu propio comprobante';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS prevent_self_receipt_review ON public.payment_receipts;
CREATE TRIGGER prevent_self_receipt_review BEFORE UPDATE ON public.payment_receipts
FOR EACH ROW EXECUTE FUNCTION public.prevent_self_receipt_review();