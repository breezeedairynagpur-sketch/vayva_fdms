CREATE TRIGGER trg_orders_set_delivery_date
BEFORE UPDATE ON orders
FOR EACH ROW
SET NEW.delivery_date = CASE
    WHEN NEW.order_status = 'delivered'
         AND OLD.order_status <> 'delivered'
    THEN CURRENT_TIMESTAMP()

    WHEN NEW.order_status = 'delivered'
         AND OLD.delivery_date IS NULL
    THEN COALESCE(NEW.delivery_date, CURRENT_TIMESTAMP())

    ELSE NEW.delivery_date
END