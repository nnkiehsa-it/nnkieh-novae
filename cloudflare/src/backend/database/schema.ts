import type { GeneratedDatabaseFunctions, GeneratedDatabaseTables, Json } from "./schema.generated.ts";

export type { Json };

type Override<TBase, TOverride> = Omit<TBase, keyof TOverride> & TOverride;

/**
 * Columns whose check constraint allows only these values. PostgreSQL reports
 * them as plain text, so a narrower type a caller relies on is stated here.
 */
interface NarrowedColumns {
  issue_categories: { read_access: "school" | "reviewed-school" | "owner-admin" };
}

type TableName = keyof GeneratedDatabaseTables;

/**
 * The columns one statement selects, checked against the generated schema.
 *
 * `Row<"issues">` is a whole row and `Selected<"issues", "id" | "title">` is the row shape of
 * `select id, title from app_private.issues`, so a column that is renamed or
 * dropped by a migration fails the build at the statement that reads it.
 */
export type Row<TName extends TableName> = TName extends keyof NarrowedColumns
  ? Override<GeneratedDatabaseTables[TName], NarrowedColumns[TName]>
  : GeneratedDatabaseTables[TName];

export type Selected<
  TName extends TableName,
  TColumn extends keyof Row<TName>,
> = Pick<Row<TName>, TColumn>;

/**
 * Arguments that mean something when they are null. PostgreSQL accepts null for
 * every argument and cannot say which ones expect it.
 */
type NullableArgument =
  | "actor_photo_url"
  | "before_key"
  | "before_occurred_at"
  | "category_id"
  | "cursor_created_at"
  | "cursor_id"
  | "cursor_number"
  | "cursor_published_at"
  | "cursor_sort_date"
  | "cursor_sort_number"
  | "parent_comment_id"
  | "result_content"
  | "review_approved_at"
  | "review_rejection_reason"
  | "support_deadline_at"
  | "support_goal"
  | "title_query";

type WithNullableArguments<TArgs> = {
  [TName in keyof TArgs]: TName extends NullableArgument ? TArgs[TName] | null : TArgs[TName];
};

export type AppApiFunctions = {
  [TName in keyof GeneratedDatabaseFunctions]: {
    Args: WithNullableArguments<GeneratedDatabaseFunctions[TName]["Args"]>;
    Returns: GeneratedDatabaseFunctions[TName]["Returns"];
  };
};
