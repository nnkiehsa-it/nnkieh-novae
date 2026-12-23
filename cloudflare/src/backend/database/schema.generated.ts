// Generated from the fully migrated PostgreSQL schema. Do not edit by hand.
export type Json = boolean | null | number | string | Json[] | { [key: string]: Json | undefined };

export interface GeneratedDatabaseTables {
  "access_assignment_audit": {
    "id": number;
    "actor_uid": string;
    "target_uid": string;
    "before_value": Json;
    "after_value": Json;
    "created_at": string;
  };
  "admin_audit_log": {
    "id": number;
    "actor_uid": string;
    "action": string;
    "domain": string;
    "target_id": string | null;
    "detail": Json;
    "created_at": string;
    "operation_id": string | null;
  };
  "announcement_comments": {
    "id": string;
    "announcement_id": string;
    "author_uid": string;
    "content": string;
    "created_at": string;
    "parent_comment_id": string | null;
    "revision": number;
  };
  "announcement_likes": {
    "announcement_id": string;
    "uid": string;
    "created_at": string;
  };
  "announcements": {
    "id": string;
    "author_uid": string;
    "title": string;
    "content": string;
    "like_count": number;
    "comment_count": number;
    "published_at": string;
    "comments_enabled": boolean;
    "revision": number;
  };
  "background_jobs": {
    "id": string;
    "job_type": string;
    "scope_id": string;
    "payload": Json;
    "status": string;
    "estimated_rows": number;
    "processed_rows": number;
    "affected_rows": number;
    "batch_size": number;
    "attempt_count": number;
    "last_attempt_id": string | null;
    "next_attempt_at": string;
    "locked_at": string | null;
    "started_at": string | null;
    "completed_at": string | null;
    "result": Json;
    "error_detail": Json | null;
    "created_by": string;
    "created_at": string;
    "updated_at": string;
    "expires_at": string;
  };
  "category_configuration_audit": {
    "id": number;
    "domain": string;
    "category_id": string | null;
    "operation": string;
    "actor_uid": string;
    "before_value": Json | null;
    "after_value": Json | null;
    "created_at": string;
  };
  "claimable_event_deliveries": {
    "id": string | null;
    "event_id": string | null;
    "destination": string | null;
    "status": string | null;
    "attempt_count": number | null;
    "last_attempt_id": string | null;
    "next_attempt_at": string | null;
    "locked_at": string | null;
    "completed_at": string | null;
    "error_detail": Json | null;
    "created_at": string | null;
    "updated_at": string | null;
    "expires_at": string | null;
  };
  "comments": {
    "id": string;
    "issue_id": string;
    "author_uid": string;
    "content": string;
    "created_at": string;
    "parent_comment_id": string | null;
    "revision": number;
  };
  "content_versions": {
    "domain": string;
    "version": number;
    "updated_at": string;
  };
  "domain_event_types": {
    "event_type": string;
  };
  "domain_events": {
    "event_id": string;
    "operation_id": string;
    "aggregate_type": string;
    "aggregate_id": string;
    "event_type": string;
    "actor_uid": string;
    "occurred_at": string;
    "payload": Json;
    "aggregate_version": number;
  };
  "event_deliveries": {
    "id": string;
    "event_id": string;
    "destination": string;
    "status": string;
    "attempt_count": number;
    "last_attempt_id": string | null;
    "next_attempt_at": string;
    "locked_at": string | null;
    "completed_at": string | null;
    "error_detail": Json | null;
    "created_at": string;
    "updated_at": string;
    "expires_at": string;
  };
  "event_destinations": {
    "destination": string;
  };
  "external_cleanup_backlog": {
    "job_id": string;
    "payload": Json;
    "created_at": string;
  };
  "facility_categories": {
    "id": string;
    "label": string;
    "is_active": boolean;
    "is_default": boolean;
    "sort_order": number;
    "created_by": string;
    "created_at": string;
    "updated_at": string;
    "author_delete_enabled": boolean;
    "max_images": number;
  };
  "facility_report_affected_users": {
    "facility_id": string;
    "uid": string;
    "created_at": string;
  };
  "facility_reports": {
    "id": string;
    "author_uid": string;
    "title": string;
    "title_search": string;
    "location": string;
    "content": string;
    "status": string;
    "affected_count": number;
    "result_content": string | null;
    "last_actor_uid": string | null;
    "created_at": string;
    "started_at": string | null;
    "closed_at": string | null;
    "updated_at": string;
    "category_id": string;
    "revision": number;
  };
  "issue_categories": {
    "id": string;
    "label": string;
    "read_access": string;
    "author_visible": boolean;
    "support_enabled": boolean;
    "support_goal": number | null;
    "support_deadline_days": number | null;
    "comments_enabled": boolean;
    "is_active": boolean;
    "is_default": boolean;
    "sort_order": number;
    "created_by": string;
    "created_at": string;
    "updated_at": string;
    "author_delete_enabled": boolean;
    "max_images": number;
    "comment_max_images": number;
  };
  "issues": {
    "id": string;
    "author_uid": string;
    "title": string;
    "content": string;
    "status": string;
    "category": string;
    "created_at": string;
    "support_count": number;
    "support_enabled": boolean;
    "support_goal": number | null;
    "support_deadline_at": string | null;
    "support_met_at": string | null;
    "review_rejection_reason": string | null;
    "title_search": string;
    "last_actor_uid": string | null;
    "result_content": string | null;
    "review_approved_at": string | null;
    "closed_at": string | null;
    "comments_enabled": boolean;
    "read_access": string;
    "author_visible": boolean;
    "support_deadline_days": number | null;
    "revision": number;
  };
  "notification_states": {
    "uid": string;
    "broadcast_opened_at": string | null;
    "admin_opened_at": string | null;
    "user_opened_at": string | null;
    "updated_at": string;
    "announcement_opened_at": string;
  };
  "notifications": {
    "id": string;
    "source": string;
    "recipient_uid": string | null;
    "type": string;
    "target_type": string;
    "target_id": string;
    "title": string;
    "actor_uid": string | null;
    "body_preview": string | null;
    "issue_category": string | null;
    "old_status": string | null;
    "new_status": string | null;
    "created_at": string;
    "expires_at": string;
    "comment_id": string | null;
    "origin": string;
  };
  "notion_pages": {
    "target_type": string;
    "target_id": string;
    "notion_page_id": string;
    "updated_at": string;
  };
  "operation_policy_history": {
    "id": number;
    "actor_uid": string;
    "revision": number;
    "before_value": Json;
    "after_value": Json;
    "reason": string;
    "created_at": string;
  };
  "operational_errors": {
    "bucket": string;
    "action": string;
    "code": string;
    "status": number;
    "count": number;
    "first_at": string;
    "last_at": string;
    "operation_id": string | null;
    "failure_id": string | null;
  };
  "operational_metrics": {
    "bucket": string;
    "database_bytes": number;
    "measured_at": string;
  };
  "operations": {
    "operation_id": string;
    "actor_uid": string;
    "action": string;
    "status": string;
    "response": Json | null;
    "error_detail": Json | null;
    "created_at": string;
    "updated_at": string;
    "expires_at": string;
    "response_expired": boolean;
  };
  "permissions": {
    "code": string;
    "label": string;
  };
  "platform_admin_notification_preferences": {
    "uid": string;
    "issue_notifications_enabled": boolean;
    "facility_notifications_enabled": boolean;
    "comment_notifications_enabled": boolean;
    "updated_at": string;
  };
  "platform_category_counters": {
    "category": string;
    "issues": number;
    "comments": number;
  };
  "platform_counters": {
    "key": string;
    "value": number;
    "updated_at": string;
  };
  "push_delivery_receipts": {
    "delivery_id": string;
    "token_hash": string;
  };
  "push_tokens": {
    "uid": string;
    "device_id": string;
    "token": string;
    "permission": string;
    "platform": string;
    "user_agent": string;
    "created_at": string;
    "updated_at": string;
    "last_confirmed_at": string;
  };
  "role_assignment_audit": {
    "id": number;
    "uid": string;
    "role_code": string;
    "operation": string;
    "actor_uid": string;
    "created_at": string;
  };
  "role_permissions": {
    "role_code": string;
    "permission_code": string;
  };
  "roles": {
    "code": string;
    "label": string;
    "created_at": string;
  };
  "runtime_settings": {
    "key": string;
    "value": string;
    "updated_at": string;
  };
  "supports": {
    "issue_id": string;
    "uid": string;
    "created_at": string;
  };
  "system_setup": {
    "singleton": boolean;
    "completed_at": string | null;
    "completed_by": string | null;
    "updated_at": string;
    "issues_enabled": boolean;
    "facilities_enabled": boolean;
    "announcement_comments_enabled": boolean;
    "announcement_max_images": number;
    "announcement_comment_max_images": number;
  };
  "uploads": {
    "id": string;
    "owner_uid": string;
    "cloudinary_public_id": string;
    "status": string;
    "visibility": string;
    "attached_target_type": string | null;
    "attached_target_id": string | null;
    "created_at": string;
    "updated_at": string;
    "expires_at": string;
    "width": number | null;
    "height": number | null;
    "size_bytes": number | null;
    "content_type": string | null;
  };
  "user_facility_category_assignments": {
    "uid": string;
    "category_id": string;
    "notify_on_created": boolean;
    "granted_by": string;
    "granted_at": string;
  };
  "user_issue_category_assignments": {
    "uid": string;
    "category_id": string;
    "granted_by": string;
    "granted_at": string;
  };
  "user_profiles": {
    "uid": string;
    "display_name": string | null;
    "photo_url": string | null;
    "cached_photo_url": string | null;
    "updated_at": string;
    "last_seen_at": string | null;
    "avatar_public_id": string | null;
    "avatar_source_url": string | null;
    "avatar_hash": string | null;
    "avatar_version": number;
    "email": string | null;
    "profile_version": number;
    "avatar_checked_at": string | null;
    "created_at": string;
  };
  "user_restrictions": {
    "uid": string;
    "restricted_until": string | null;
    "restricted_permanently": boolean;
    "reason": string | null;
    "updated_by": string;
    "created_at": string;
    "updated_at": string;
    "target_type": string;
    "preset": string;
  };
  "user_role_assignments": {
    "uid": string;
    "role_code": string;
    "granted_by": string;
    "granted_at": string;
  };
  "user_roles": {
    "uid": string;
    "role": string;
    "created_at": string;
    "updated_at": string;
  };
}

export interface GeneratedDatabaseFunctions {
  "backend_announcement_comment_to_json": {
    Args: { "comment_record": GeneratedDatabaseTables["announcement_comments"]; "replies"?: Json };
    Returns: Json;
  };
  "backend_announcement_to_json": {
    Args: { "announcement_record": GeneratedDatabaseTables["announcements"]; "actor_uid": string };
    Returns: Json;
  };
  "backend_assert_issue_comment_access": {
    Args: { "issue_id": string; "actor_uid": string; "actor_is_admin": boolean; "private_to_owner_categories": string[]; "review_required_categories": string[]; "public_comment_categories": string[] };
    Returns: GeneratedDatabaseTables["issues"];
  };
  "backend_comment_to_json": {
    Args: { "comment_record": GeneratedDatabaseTables["comments"]; "replies"?: Json };
    Returns: Json;
  };
  "backend_commit_user_avatar": {
    Args: { "actor_uid": string; "next_avatar_hash": string; "next_avatar_public_id": string; "next_avatar_source_url": string; "next_cached_photo_url": string; "next_avatar_version": number; "next_display_name": string };
    Returns: Json;
  };
  "backend_complete_initial_setup": {
    Args: { "actor_uid": string; "issue_categories": Json; "facility_categories": Json; "issues_enabled": boolean; "facilities_enabled": boolean };
    Returns: Json;
  };
  "backend_create_announcement": {
    Args: { "actor_uid": string; "announcement_title": string; "announcement_content": string };
    Returns: Json;
  };
  "backend_create_announcement_comment": {
    Args: { "announcement_id": string; "parent_comment_id": string; "actor_uid": string; "comment_content": string };
    Returns: Json;
  };
  "backend_create_facility": {
    Args: { "actor_uid": string; "facility_title": string; "facility_location": string; "facility_content": string; "facility_category": string };
    Returns: Json;
  };
  "backend_create_issue": {
    Args: { "actor_uid": string; "issue_title": string; "issue_content": string; "issue_category": string; "issue_status": string; "support_enabled": boolean; "support_goal": number; "support_deadline_at": string; "author_is_private": boolean; "actor_is_admin": boolean; "private_to_owner_categories": string[]; "review_required_categories": string[]; "author_private_categories": string[] };
    Returns: Json;
  };
  "backend_create_issue_comment": {
    Args: { "issue_id": string; "parent_comment_id": string; "actor_uid": string; "actor_is_admin": boolean; "comment_content": string; "private_to_owner_categories": string[]; "review_required_categories": string[]; "public_comment_categories": string[] };
    Returns: Json;
  };
  "backend_delete_announcement": {
    Args: { "announcement_id": string };
    Returns: void;
  };
  "backend_delete_announcement_comment": {
    Args: { "comment_id": string; "actor_uid": string; "actor_is_admin": boolean };
    Returns: Json;
  };
  "backend_delete_facility": {
    Args: { "facility_id": string; "actor_uid": string; "actor_can_manage": boolean; "author_delete_enabled": boolean };
    Returns: Json;
  };
  "backend_delete_facility_category": {
    Args: { "category_id": string; "actor_uid": string };
    Returns: Json;
  };
  "backend_delete_issue": {
    Args: { "issue_id": string; "actor_uid": string; "actor_can_manage": boolean; "author_delete_enabled": boolean };
    Returns: Json;
  };
  "backend_delete_issue_category": {
    Args: { "category_id": string; "actor_uid": string };
    Returns: Json;
  };
  "backend_delete_issue_comment": {
    Args: { "comment_id": string; "actor_uid": string; "actor_is_admin": boolean };
    Returns: Json;
  };
  "backend_estimate_category_policy_changes": {
    Args: { "actor_uid": string; "issue_categories": Json; "deleted_issue_category_ids": string[]; "announcement_comments_enabled": boolean };
    Returns: Json;
  };
  "backend_estimate_retention_cleanup": {
    Args: { "actor_uid": string; "retention_config": Json };
    Returns: Json;
  };
  "backend_facility_affected": {
    Args: { "facility": GeneratedDatabaseTables["facility_reports"]; "actor_uid": string };
    Returns: boolean;
  };
  "backend_facility_fields": {
    Args: { "facility": GeneratedDatabaseTables["facility_reports"]; "actor_uid": string; "current_user_affected": boolean; "can_manage": boolean };
    Returns: Json;
  };
  "backend_get_access_context": {
    Args: { "actor_uid": string };
    Returns: Json;
  };
  "backend_get_announcement": {
    Args: { "announcement_id": string; "actor_uid": string };
    Returns: Json;
  };
  "backend_get_announcement_unread_hint": {
    Args: { "actor_uid": string };
    Returns: Json;
  };
  "backend_get_facility": {
    Args: { "facility_id": string; "actor_uid": string; "actor_can_manage": boolean };
    Returns: Json;
  };
  "backend_get_issue": {
    Args: { "issue_id": string; "actor_uid": string; "actor_is_admin": boolean; "private_to_owner_categories": string[]; "review_required_categories": string[]; "author_private_categories": string[] };
    Returns: Json;
  };
  "backend_get_notification_read_state": {
    Args: { "actor_uid": string };
    Returns: Json;
  };
  "backend_get_notification_unread_hint": {
    Args: { "actor_uid": string; "actor_is_admin": boolean };
    Returns: Json;
  };
  "backend_get_platform_admin_notification_preferences": {
    Args: { "actor_uid": string };
    Returns: Json;
  };
  "backend_get_session_bootstrap_snapshot": {
    Args: { "actor_uid": string; "actor_is_admin": boolean; "actor_email": string; "actor_name": string; "actor_photo_url": string; "record_visit": boolean };
    Returns: Json;
  };
  "backend_issue_fields": {
    Args: { "issue_record": GeneratedDatabaseTables["issues"]; "actor_uid": string; "actor_is_admin": boolean; "current_user_supported": boolean };
    Returns: Json;
  };
  "backend_issue_list_to_json": {
    Args: { "issue_record": GeneratedDatabaseTables["issues"]; "actor_uid": string; "actor_is_admin": boolean; "current_user_supported": boolean; "private_to_owner_categories": string[]; "review_required_categories": string[]; "author_private_categories": string[] };
    Returns: Json;
  };
  "backend_issue_to_json": {
    Args: { "issue_record": GeneratedDatabaseTables["issues"]; "actor_uid": string; "actor_is_admin": boolean; "private_to_owner_categories": string[]; "review_required_categories": string[]; "author_private_categories": string[] };
    Returns: Json;
  };
  "backend_list_admin_activity": {
    Args: { "window_hours"?: number; "before_occurred_at"?: string; "before_key"?: string; "page_limit"?: number };
    Returns: Json;
  };
  "backend_list_admin_audit": {
    Args: { "search_query"?: string; "page_limit"?: number; "page_offset"?: number };
    Returns: Json;
  };
  "backend_list_admin_users": {
    Args: { "search_query"?: string; "page_limit"?: number; "page_offset"?: number };
    Returns: Json;
  };
  "backend_list_announcement_comments": {
    Args: { "announcement_id": string; "cursor_id": string; "cursor_created_at": string; "page_size": number; "sort_name": string };
    Returns: Json;
  };
  "backend_list_announcements": {
    Args: { "actor_uid": string; "page_size": number; "cursor_id": string; "cursor_published_at": string };
    Returns: Json;
  };
  "backend_list_announcements_snapshot": {
    Args: { "actor_uid": string; "page_size": number; "cursor_id": string; "cursor_published_at": string };
    Returns: Json;
  };
  "backend_list_facilities": {
    Args: { "actor_uid": string; "actor_is_admin": boolean; "managed_category_ids": string[]; "category_filter": string; "bucket": string; "status_filter": string; "search_query": string; "sort_name": string; "cursor_created_at": string; "cursor_number": number; "cursor_id": string; "page_size": number };
    Returns: Json;
  };
  "backend_list_facilities_snapshot": {
    Args: { "actor_uid": string; "actor_is_admin": boolean; "managed_category_ids": string[]; "category_filter": string; "bucket": string; "status_filter": string; "search_query": string; "sort_name": string; "cursor_created_at": string; "cursor_number": number; "cursor_id": string; "page_size": number };
    Returns: Json;
  };
  "backend_list_issue_comments": {
    Args: { "issue_id": string; "actor_uid": string; "actor_is_admin": boolean; "cursor_id": string; "cursor_created_at": string; "page_size": number; "sort_name": string; "private_to_owner_categories": string[]; "review_required_categories": string[]; "public_comment_categories": string[] };
    Returns: Json;
  };
  "backend_list_issues": {
    Args: { "action_name": string; "actor_uid": string; "actor_is_admin": boolean; "active_filter": string; "status_bucket": string; "sort_name": string; "page_size": number; "title_query": string; "cursor_id": string; "cursor_created_at": string; "cursor_sort_date": string; "cursor_sort_number": number; "private_to_owner_categories": string[]; "review_required_categories": string[]; "author_private_categories": string[] };
    Returns: Json;
  };
  "backend_list_issues_snapshot": {
    Args: { "action_name": string; "actor_uid": string; "actor_can_manage": boolean; "active_filter": string; "status_bucket": string; "sort_name": string; "page_size": number; "title_query": string; "cursor_id": string; "cursor_created_at": string; "cursor_sort_date": string; "cursor_sort_number": number };
    Returns: Json;
  };
  "backend_list_notifications": {
    Args: { "actor_uid": string; "actor_is_admin": boolean; "notification_source": string; "page_size": number; "cursor_id": string; "cursor_created_at": string };
    Returns: Json;
  };
  "backend_list_platform_jobs": {
    Args: { "actor_uid": string; "page_limit"?: number };
    Returns: Json;
  };
  "backend_list_user_issues": {
    Args: { "actor_uid": string; "actor_is_admin": boolean; "status_bucket": string; "sort_name": string; "page_size": number; "cursor_id": string; "cursor_created_at": string; "cursor_sort_date": string; "cursor_sort_number": number; "private_to_owner_categories": string[]; "review_required_categories": string[]; "author_private_categories": string[]; "title_query": string };
    Returns: Json;
  };
  "backend_list_user_issues_snapshot": {
    Args: { "actor_uid": string; "actor_is_admin": boolean; "status_bucket": string; "sort_name": string; "page_size": number; "cursor_id": string; "cursor_created_at": string; "cursor_sort_date": string; "cursor_sort_number": number; "title_query": string };
    Returns: Json;
  };
  "backend_mark_announcements_opened": {
    Args: { "actor_uid": string; "opened_through": string };
    Returns: Json;
  };
  "backend_mark_notifications_opened": {
    Args: { "actor_uid": string; "opened_at": string };
    Returns: Json;
  };
  "backend_moderate_issue_status": {
    Args: { "issue_id": string; "actor_uid": string; "actor_is_admin": boolean; "next_status": string; "review_rejection_reason": string; "support_deadline_at": string; "review_approved_at": string; "result_content": string; "private_to_owner_categories": string[]; "review_required_categories": string[]; "author_private_categories": string[] };
    Returns: Json;
  };
  "backend_notification_state_to_json": {
    Args: { "state_record": GeneratedDatabaseTables["notification_states"] };
    Returns: Json;
  };
  "backend_notification_to_json": {
    Args: { "notification_record": GeneratedDatabaseTables["notifications"]; "opened_at": string };
    Returns: Json;
  };
  "backend_platform_admin_notification_recipients": {
    Args: { "notification_kind": string };
    Returns: Json;
  };
  "backend_process_platform_job_batch": {
    Args: { "batch_size"?: number };
    Returns: Json;
  };
  "backend_push_notification_preference": {
    Args: { "actor_uid": string; "device_id": string; "permission": string };
    Returns: Json;
  };
  "backend_reconcile_platform_admins": {
    Args: { "actor_uid": string; "admin_emails": string[] };
    Returns: Json;
  };
  "backend_reconcile_scope_target_admin": {
    Args: { "actor_uid": string; "target_uid": string; "admin_emails": string[] };
    Returns: boolean;
  };
  "backend_register_push_token": {
    Args: { "actor_uid": string; "device_id": string; "token": string; "permission": string; "platform": string; "user_agent": string };
    Returns: Json;
  };
  "backend_save_announcement_image_policy": {
    Args: { "actor_uid": string; "max_images": number; "comment_max_images": number };
    Returns: void;
  };
  "backend_save_category_management": {
    Args: { "actor_uid": string; "issue_categories": Json; "facility_categories": Json; "deleted_issue_category_ids": string[]; "deleted_facility_category_ids": string[]; "issues_enabled": boolean; "facilities_enabled": boolean; "announcement_comments_enabled": boolean };
    Returns: Json;
  };
  "backend_save_platform_settings": {
    Args: { "actor_uid": string; "image_settings": Json; "retention_config": Json };
    Returns: Json;
  };
  "backend_set_announcement_like": {
    Args: { "announcement_id": string; "actor_uid": string; "liked": boolean };
    Returns: Json;
  };
  "backend_toggle_facility_affected": {
    Args: { "facility_id": string; "actor_uid": string };
    Returns: Json;
  };
  "backend_toggle_support": {
    Args: { "issue_id": string; "actor_uid": string; "remove_support": boolean };
    Returns: Array<{ "supported": boolean; "support_count": number; "goal_met": boolean }>;
  };
  "backend_update_facility_status": {
    Args: { "facility_id": string; "actor_uid": string; "actor_can_manage": boolean; "next_status": string; "result_content"?: string };
    Returns: Json;
  };
  "backend_update_platform_admin_notification_preferences": {
    Args: { "actor_uid": string; "issue_notifications_enabled": boolean; "facility_notifications_enabled": boolean; "comment_notifications_enabled": boolean };
    Returns: Json;
  };
  "backend_update_platform_features": {
    Args: { "actor_uid": string; "issues_enabled": boolean; "facilities_enabled": boolean };
    Returns: Json;
  };
  "backend_update_user_access_scope": {
    Args: { "actor_uid": string; "target_uid": string; "scope_kind": string; "category_id": string; "grant_access": boolean };
    Returns: Json;
  };
  "claim_background_jobs": {
    Args: { "requested_batch_size"?: number };
    Returns: Array<{ "id": string; "job_type": string; "scope_id": string; "payload": Json; "status": string; "estimated_rows": number; "processed_rows": number; "affected_rows": number; "batch_size": number; "attempt_count": number; "last_attempt_id": string; "next_attempt_at": string; "locked_at": string; "started_at": string; "completed_at": string; "result": Json; "error_detail": Json; "created_by": string; "created_at": string; "updated_at": string; "expires_at": string }>;
  };
  "claim_event_deliveries": {
    Args: { "target_destination": string; "batch_size"?: number };
    Returns: Array<{ "delivery_id": string; "event_id": string; "operation_id": string; "destination": string; "attempt_count": number; "event_type": string; "aggregate_type": string; "aggregate_id": string; "actor_uid": string; "occurred_at": string; "payload": Json; "aggregate_version": number; "last_attempt_id": string }>;
  };
  "claim_operation": {
    Args: { "operation_id": string; "actor_uid": string; "action_name": string };
    Returns: Array<{ "claimed": boolean; "completed": boolean; "response": Json }>;
  };
  "complete_background_job": {
    Args: { "job_id": string; "attempt_id": string; "job_result"?: Json };
    Returns: void;
  };
  "complete_event_delivery": {
    Args: { "delivery_id": string; "attempt_id": string };
    Returns: void;
  };
  "complete_operation": {
    Args: { "operation_id": string; "action_response": Json };
    Returns: void;
  };
  "enqueue_background_job": {
    Args: { "job_type": string; "scope_id": string; "payload"?: Json; "created_by"?: string };
    Returns: string;
  };
  "fail_background_job": {
    Args: { "job_id": string; "attempt_id": string; "error_info": Json };
    Returns: void;
  };
  "fail_event_delivery": {
    Args: { "delivery_id": string; "attempt_id": string; "error_info": Json };
    Returns: void;
  };
  "fail_operation": {
    Args: { "operation_id": string; "error_detail": Json };
    Returns: void;
  };
  "get_admin_overview": {
    Args: { "window_hours"?: number };
    Returns: Json;
  };
  "get_platform_dashboard_snapshot": {
    Args: Record<string, never>;
    Returns: Json;
  };
  "pending_delivery_destinations": {
    Args: Record<string, never>;
    Returns: string[];
  };
  "record_domain_event": {
    Args: { "operation_id": string; "aggregate_type": string; "aggregate_id": string; "event_type": string; "actor_uid": string; "payload"?: Json; "destinations"?: string[] };
    Returns: string;
  };
  "reject_expired_support_issues": {
    Args: Record<string, never>;
    Returns: number;
  };
  "run_scheduled_maintenance_cleanup": {
    Args: Record<string, never>;
    Returns: Json;
  };
  "save_operation_policies": {
    Args: { "actor_uid": string; "expected_revision": number; "policy_values": Json; "reason": string };
    Returns: Json;
  };
  "set_operation_context": {
    Args: { "operation_id": string };
    Returns: void;
  };
}

/** Functions that answer with rows rather than one value. */
export const SET_RETURNING_FUNCTIONS: ReadonlySet<string> = new Set([
  "backend_toggle_support",
  "claim_background_jobs",
  "claim_event_deliveries",
  "claim_operation",
]);

/** Arguments the driver must send as JSON text; it would turn a bare array into a PostgreSQL array. */
export const JSON_FUNCTION_ARGUMENTS: ReadonlyMap<string, readonly string[]> = new Map([
  ["backend_announcement_comment_to_json", ["replies"]],
  ["backend_comment_to_json", ["replies"]],
  ["backend_complete_initial_setup", ["issue_categories","facility_categories"]],
  ["backend_estimate_category_policy_changes", ["issue_categories"]],
  ["backend_estimate_retention_cleanup", ["retention_config"]],
  ["backend_save_category_management", ["issue_categories","facility_categories"]],
  ["backend_save_platform_settings", ["image_settings","retention_config"]],
  ["complete_background_job", ["job_result"]],
  ["complete_operation", ["action_response"]],
  ["enqueue_background_job", ["payload"]],
  ["fail_background_job", ["error_info"]],
  ["fail_event_delivery", ["error_info"]],
  ["fail_operation", ["error_detail"]],
  ["record_domain_event", ["payload"]],
  ["save_operation_policies", ["policy_values"]],
]);
