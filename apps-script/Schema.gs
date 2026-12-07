// Built from schema/workbook.json. Run npm run build after schema changes.
var CRM_SCHEMA = {
  "version": 1,
  "tables": [
    {
      "name": "Users",
      "phase": 1,
      "key": "user_id",
      "protection": "sheet",
      "columns": [
        {
          "name": "user_id",
          "type": "text",
          "required": true
        },
        {
          "name": "name",
          "type": "text",
          "required": true
        },
        {
          "name": "email",
          "type": "email",
          "required": true
        },
        {
          "name": "role",
          "type": "text",
          "required": true,
          "enum": [
            "Admin",
            "Sales Manager",
            "Salesperson",
            "Read-only"
          ]
        },
        {
          "name": "active",
          "type": "boolean",
          "required": true
        },
        {
          "name": "created_at",
          "type": "timestamp"
        },
        {
          "name": "updated_at",
          "type": "timestamp"
        }
      ]
    },
    {
      "name": "Customers",
      "phase": 1,
      "key": "customer_id",
      "protection": "header",
      "columns": [
        {
          "name": "customer_id",
          "type": "text",
          "required": true
        },
        {
          "name": "customer_name",
          "type": "text",
          "required": true
        },
        {
          "name": "company_name",
          "type": "text"
        },
        {
          "name": "phone_raw",
          "type": "text"
        },
        {
          "name": "phone_normalized",
          "type": "phone"
        },
        {
          "name": "email",
          "type": "email"
        },
        {
          "name": "city",
          "type": "text"
        },
        {
          "name": "state",
          "type": "text"
        },
        {
          "name": "address",
          "type": "text"
        },
        {
          "name": "gstin",
          "type": "text"
        },
        {
          "name": "created_by_user_id",
          "type": "text",
          "required": true,
          "references": "Users"
        },
        {
          "name": "created_at",
          "type": "timestamp",
          "required": true
        },
        {
          "name": "updated_at",
          "type": "timestamp"
        }
      ]
    },
    {
      "name": "Leads",
      "phase": 1,
      "key": "lead_id",
      "protection": "header",
      "columns": [
        {
          "name": "lead_id",
          "type": "text",
          "required": true
        },
        {
          "name": "source",
          "type": "text",
          "required": true,
          "enum": [
            "Manual",
            "IndiaMART",
            "Other"
          ]
        },
        {
          "name": "external_id",
          "type": "text"
        },
        {
          "name": "customer_id",
          "type": "text",
          "required": true,
          "references": "Customers"
        },
        {
          "name": "requirement",
          "type": "text"
        },
        {
          "name": "requested_quantity",
          "type": "text"
        },
        {
          "name": "requested_unit",
          "type": "text"
        },
        {
          "name": "received_at",
          "type": "timestamp",
          "required": true
        },
        {
          "name": "assigned_user_id",
          "type": "text",
          "references": "Users"
        },
        {
          "name": "status",
          "type": "text",
          "required": true,
          "enum": [
            "New",
            "Assigned",
            "Contacted",
            "Requirement Confirmed",
            "Quotation Pending",
            "Quotation Sent",
            "Negotiation",
            "Won",
            "Lost"
          ]
        },
        {
          "name": "priority",
          "type": "text",
          "required": true,
          "enum": [
            "Low",
            "Normal",
            "High"
          ]
        },
        {
          "name": "next_follow_up_at",
          "type": "timestamp"
        },
        {
          "name": "created_by_user_id",
          "type": "text",
          "required": true,
          "references": "Users"
        },
        {
          "name": "created_at",
          "type": "timestamp",
          "required": true
        },
        {
          "name": "updated_at",
          "type": "timestamp"
        }
      ]
    },
    {
      "name": "Activities",
      "phase": 1,
      "key": "activity_id",
      "protection": "header",
      "columns": [
        {
          "name": "activity_id",
          "type": "text",
          "required": true
        },
        {
          "name": "customer_id",
          "type": "text",
          "required": true,
          "references": "Customers"
        },
        {
          "name": "lead_id",
          "type": "text",
          "required": true,
          "references": "Leads"
        },
        {
          "name": "activity_type",
          "type": "text",
          "required": true,
          "enum": [
            "Note",
            "Call",
            "Email",
            "Meeting",
            "Follow-up",
            "Assignment",
            "Status Change"
          ]
        },
        {
          "name": "note_internal",
          "type": "text"
        },
        {
          "name": "actor_user_id",
          "type": "text",
          "required": true,
          "references": "Users"
        },
        {
          "name": "occurred_at",
          "type": "timestamp",
          "required": true
        },
        {
          "name": "created_at",
          "type": "timestamp",
          "required": true
        }
      ]
    },
    {
      "name": "Products",
      "phase": 3,
      "key": "product_id",
      "protection": "sheet",
      "columns": [
        {
          "name": "product_id",
          "type": "text",
          "required": true
        },
        {
          "name": "sku",
          "type": "text"
        },
        {
          "name": "brand",
          "type": "text"
        },
        {
          "name": "product_name",
          "type": "text"
        },
        {
          "name": "category",
          "type": "text"
        },
        {
          "name": "description",
          "type": "text"
        },
        {
          "name": "pack_size",
          "type": "text"
        },
        {
          "name": "unit",
          "type": "text"
        },
        {
          "name": "list_price_paise",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "selling_price_paise",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "price_tax_basis",
          "type": "text"
        },
        {
          "name": "tax_rate_basis_points",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "tax_confirmed",
          "type": "boolean"
        },
        {
          "name": "hsn_code",
          "type": "text"
        },
        {
          "name": "active",
          "type": "boolean"
        },
        {
          "name": "updated_by_user_id",
          "type": "text",
          "references": "Users"
        },
        {
          "name": "created_at",
          "type": "timestamp"
        },
        {
          "name": "updated_at",
          "type": "timestamp"
        }
      ]
    },
    {
      "name": "Quotations",
      "phase": 3,
      "key": "quotation_id",
      "protection": "sheet",
      "columns": [
        {
          "name": "quotation_id",
          "type": "text",
          "required": true
        },
        {
          "name": "quotation_group_id",
          "type": "text"
        },
        {
          "name": "quotation_number",
          "type": "text"
        },
        {
          "name": "version",
          "type": "integer",
          "minimum": 1
        },
        {
          "name": "customer_id",
          "type": "text",
          "references": "Customers"
        },
        {
          "name": "lead_id",
          "type": "text",
          "references": "Leads"
        },
        {
          "name": "status",
          "type": "text"
        },
        {
          "name": "customer_name_snapshot",
          "type": "text"
        },
        {
          "name": "customer_company_snapshot",
          "type": "text"
        },
        {
          "name": "customer_phone_snapshot",
          "type": "text"
        },
        {
          "name": "customer_email_snapshot",
          "type": "text"
        },
        {
          "name": "customer_address_snapshot",
          "type": "text"
        },
        {
          "name": "customer_gstin_snapshot",
          "type": "text"
        },
        {
          "name": "company_details_snapshot",
          "type": "text"
        },
        {
          "name": "tax_policy_snapshot",
          "type": "text"
        },
        {
          "name": "rounding_policy_snapshot",
          "type": "text"
        },
        {
          "name": "subtotal_paise",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "discount_paise",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "taxable_value_paise",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "tax_total_paise",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "freight_paise",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "freight_tax_paise",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "rounding_adjustment_paise",
          "type": "integer"
        },
        {
          "name": "grand_total_paise",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "payment_terms",
          "type": "text"
        },
        {
          "name": "delivery_terms",
          "type": "text"
        },
        {
          "name": "valid_until",
          "type": "date"
        },
        {
          "name": "revision_reason",
          "type": "text"
        },
        {
          "name": "supersedes_quotation_id",
          "type": "text",
          "references": "Quotations"
        },
        {
          "name": "pdf_file_id",
          "type": "text"
        },
        {
          "name": "created_by_user_id",
          "type": "text",
          "references": "Users"
        },
        {
          "name": "approved_by_user_id",
          "type": "text",
          "references": "Users"
        },
        {
          "name": "approved_at",
          "type": "timestamp"
        },
        {
          "name": "finalized_at",
          "type": "timestamp"
        },
        {
          "name": "created_at",
          "type": "timestamp"
        },
        {
          "name": "updated_at",
          "type": "timestamp"
        }
      ]
    },
    {
      "name": "QuotationItems",
      "phase": 3,
      "key": "item_id",
      "protection": "sheet",
      "columns": [
        {
          "name": "item_id",
          "type": "text",
          "required": true
        },
        {
          "name": "quotation_id",
          "type": "text",
          "references": "Quotations"
        },
        {
          "name": "product_id",
          "type": "text",
          "references": "Products"
        },
        {
          "name": "sku_snapshot",
          "type": "text"
        },
        {
          "name": "description_snapshot",
          "type": "text"
        },
        {
          "name": "pack_size_snapshot",
          "type": "text"
        },
        {
          "name": "unit_snapshot",
          "type": "text"
        },
        {
          "name": "quantity_scaled",
          "type": "integer",
          "minimum": 1
        },
        {
          "name": "quantity_scale",
          "type": "integer",
          "minimum": 1
        },
        {
          "name": "unit_price_paise",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "price_tax_basis_snapshot",
          "type": "text"
        },
        {
          "name": "discount_basis_points",
          "type": "integer",
          "minimum": 0,
          "maximum": 10000
        },
        {
          "name": "tax_rate_basis_points",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "hsn_snapshot",
          "type": "text"
        },
        {
          "name": "taxable_value_paise",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "tax_paise",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "line_total_paise",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "sort_order",
          "type": "integer",
          "minimum": 0
        }
      ]
    },
    {
      "name": "Messages",
      "phase": 4,
      "key": "message_id",
      "protection": "sheet",
      "columns": [
        {
          "name": "message_id",
          "type": "text",
          "required": true
        },
        {
          "name": "customer_id",
          "type": "text",
          "references": "Customers"
        },
        {
          "name": "quotation_id",
          "type": "text",
          "references": "Quotations"
        },
        {
          "name": "consent_id",
          "type": "text",
          "references": "MessageConsents"
        },
        {
          "name": "channel",
          "type": "text"
        },
        {
          "name": "recipient_phone",
          "type": "text"
        },
        {
          "name": "template_identifier",
          "type": "text"
        },
        {
          "name": "customer_message",
          "type": "text"
        },
        {
          "name": "requested_by_user_id",
          "type": "text",
          "references": "Users"
        },
        {
          "name": "confirmed_at",
          "type": "timestamp"
        },
        {
          "name": "idempotency_key",
          "type": "text"
        },
        {
          "name": "provider_message_id",
          "type": "text"
        },
        {
          "name": "status",
          "type": "text"
        },
        {
          "name": "attempt_count",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "last_error_code",
          "type": "text"
        },
        {
          "name": "last_error_summary",
          "type": "text"
        },
        {
          "name": "requested_at",
          "type": "timestamp"
        },
        {
          "name": "sent_at",
          "type": "timestamp"
        },
        {
          "name": "delivered_at",
          "type": "timestamp"
        },
        {
          "name": "updated_at",
          "type": "timestamp"
        }
      ]
    },
    {
      "name": "Settings",
      "phase": 5,
      "key": "setting_id",
      "protection": "sheet",
      "columns": [
        {
          "name": "setting_id",
          "type": "text",
          "required": true
        },
        {
          "name": "setting_name",
          "type": "text"
        },
        {
          "name": "setting_value",
          "type": "text"
        },
        {
          "name": "approved_by_user_id",
          "type": "text",
          "references": "Users"
        },
        {
          "name": "approved_at",
          "type": "timestamp"
        },
        {
          "name": "updated_at",
          "type": "timestamp"
        }
      ]
    },
    {
      "name": "AuditLog",
      "phase": 5,
      "key": "audit_id",
      "protection": "sheet",
      "columns": [
        {
          "name": "audit_id",
          "type": "text",
          "required": true
        },
        {
          "name": "actor_user_id",
          "type": "text",
          "references": "Users"
        },
        {
          "name": "action",
          "type": "text"
        },
        {
          "name": "record_type",
          "type": "text"
        },
        {
          "name": "record_id",
          "type": "text"
        },
        {
          "name": "change_summary",
          "type": "text"
        },
        {
          "name": "occurred_at",
          "type": "timestamp"
        }
      ]
    },
    {
      "name": "IntegrationEvents",
      "phase": 2,
      "key": "event_id",
      "protection": "sheet",
      "columns": [
        {
          "name": "event_id",
          "type": "text",
          "required": true
        },
        {
          "name": "integration",
          "type": "text"
        },
        {
          "name": "direction",
          "type": "text"
        },
        {
          "name": "external_event_id",
          "type": "text"
        },
        {
          "name": "idempotency_key",
          "type": "text"
        },
        {
          "name": "status",
          "type": "text"
        },
        {
          "name": "related_record_id",
          "type": "text"
        },
        {
          "name": "attempt_count",
          "type": "integer",
          "minimum": 0
        },
        {
          "name": "last_error_code",
          "type": "text"
        },
        {
          "name": "last_error_summary",
          "type": "text"
        },
        {
          "name": "next_retry_at",
          "type": "timestamp"
        },
        {
          "name": "received_at",
          "type": "timestamp"
        },
        {
          "name": "processed_at",
          "type": "timestamp"
        },
        {
          "name": "updated_at",
          "type": "timestamp"
        }
      ]
    },
    {
      "name": "MessageConsents",
      "phase": 4,
      "key": "consent_id",
      "protection": "sheet",
      "columns": [
        {
          "name": "consent_id",
          "type": "text",
          "required": true
        },
        {
          "name": "customer_id",
          "type": "text",
          "references": "Customers"
        },
        {
          "name": "recipient_phone",
          "type": "text"
        },
        {
          "name": "channel",
          "type": "text"
        },
        {
          "name": "purpose",
          "type": "text"
        },
        {
          "name": "evidence_reference",
          "type": "text"
        },
        {
          "name": "recorded_by_user_id",
          "type": "text",
          "references": "Users"
        },
        {
          "name": "granted_at",
          "type": "timestamp"
        },
        {
          "name": "revoked_at",
          "type": "timestamp"
        },
        {
          "name": "created_at",
          "type": "timestamp"
        }
      ]
    }
  ]
};
