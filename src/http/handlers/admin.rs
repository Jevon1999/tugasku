use laravel::db;
use laravel::http::client;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

#[derive(Serialize)]
struct BotStats {
    total_users: i64,
    active_users: i64,
    inactive_users: i64,
    pending_tasks: i64,
    overdue_tasks: i64,
    done_tasks: i64,
    reminders_sent_today: i64,
    reminders_failed_today: i64,
}

#[derive(Serialize)]
struct BotUserRow {
    id: i64,
    chat_id: i64,
    username: Option<String>,
    full_name: String,
    role: String,
    remind_time: String,
    is_active: bool,
    pending_count: i64,
    overdue_count: i64,
    done_count: i64,
}

#[derive(Serialize)]
struct DailyReminderLogRow {
    id: i64,
    full_name: String,
    username: Option<String>,
    remind_date: String,
    status: String,
    attempts: i16,
    sent_at: Option<String>,
}

#[derive(Serialize)]
struct TaskReminderLogRow {
    id: i64,
    full_name: String,
    course_name: String,
    task_title: String,
    reminder_type: String,
    sent_at: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct BroadcastForm {
    #[validate(required, min_length(3), max_length(3500))]
    message: String,
}

#[laravel::auth::page(home)]
pub async fn dashboard() -> laravel::Result<Page> {
    let bot_db = db::connection("bot_db")?;

    let total_users = db::query!(bot_db, "SELECT COUNT(*) FROM users")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
    let active_users = db::query!(bot_db, "SELECT COUNT(*) FROM users WHERE is_active = TRUE")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
    let pending_tasks = db::query!(bot_db, "SELECT COUNT(*) FROM tasks WHERE status = 'pending'")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
    let overdue_tasks = db::query!(bot_db, "SELECT COUNT(*) FROM tasks WHERE status = 'overdue'")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
    let done_tasks = db::query!(bot_db, "SELECT COUNT(*) FROM tasks WHERE status = 'done'")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
    let reminders_sent_today = db::query!(
        bot_db,
        "SELECT COUNT(*) FROM reminder_logs WHERE remind_date = CURRENT_DATE AND status = 'sent'"
    )
    .scalar::<i64>()
    .await?
    .unwrap_or(0);
    let reminders_failed_today = db::query!(
        bot_db,
        "SELECT COUNT(*) FROM reminder_logs WHERE remind_date = CURRENT_DATE AND status = 'failed'"
    )
    .scalar::<i64>()
    .await?
    .unwrap_or(0);

    let log_rows = db::query!(
        bot_db,
        "SELECT rl.id, u.full_name, u.username,
                to_char(rl.remind_date, 'DD-MM-YYYY') AS remind_date,
                rl.status, rl.attempts,
                to_char(rl.sent_at AT TIME ZONE 'Asia/Jakarta', 'DD-MM-YYYY HH24:MI:SS') AS sent_at
         FROM reminder_logs rl
         JOIN users u ON u.id = rl.user_id
         ORDER BY rl.remind_date DESC, rl.id DESC
         LIMIT 10"
    )
    .select()
    .await?;

    let mut recent_logs = Vec::with_capacity(log_rows.len());
    for row in log_rows {
        recent_logs.push(DailyReminderLogRow {
            id: row.try_get("id")?,
            full_name: row.try_get("full_name")?,
            username: row.try_get("username")?,
            remind_date: row.try_get("remind_date")?,
            status: row.try_get("status")?,
            attempts: row.try_get("attempts")?,
            sent_at: row.try_get("sent_at")?,
        });
    }

    let stats = BotStats {
        total_users,
        active_users,
        inactive_users: total_users - active_users,
        pending_tasks,
        overdue_tasks,
        done_tasks,
        reminders_sent_today,
        reminders_failed_today,
    };

    Ok(inertia::render(
        "Admin/Dashboard",
        props! {
            stats => stats,
            recentLogs => recent_logs,
        },
    ))
}

pub async fn users() -> laravel::Result<Page> {
    let bot_db = db::connection("bot_db")?;

    let rows = db::query!(
        bot_db,
        "SELECT u.id, u.chat_id, u.username, u.full_name, u.role,
                to_char(u.remind_time, 'HH24:MI') AS remind_time,
                u.is_active,
                COUNT(t.id) FILTER (WHERE t.status = 'pending') AS pending_count,
                COUNT(t.id) FILTER (WHERE t.status = 'overdue') AS overdue_count,
                COUNT(t.id) FILTER (WHERE t.status = 'done') AS done_count
         FROM users u
         LEFT JOIN tasks t ON t.user_id = u.id
         GROUP BY u.id
         ORDER BY u.id ASC"
    )
    .select()
    .await?;

    let mut users = Vec::with_capacity(rows.len());
    for row in rows {
        users.push(BotUserRow {
            id: row.try_get("id")?,
            chat_id: row.try_get("chat_id")?,
            username: row.try_get("username")?,
            full_name: row.try_get("full_name")?,
            role: row.try_get("role")?,
            remind_time: row.try_get("remind_time")?,
            is_active: row.try_get("is_active")?,
            pending_count: row.try_get("pending_count")?,
            overdue_count: row.try_get("overdue_count")?,
            done_count: row.try_get("done_count")?,
        });
    }

    Ok(inertia::render("Admin/Users", props! { users => users }))
}

pub async fn toggle_user(Params(id): Params<i64>) -> laravel::Result<Redirect> {
    let bot_db = db::connection("bot_db")?;

    db::query!(
        bot_db,
        "UPDATE users SET is_active = NOT is_active WHERE id = {id}"
    )
    .update()
    .await?;

    Ok(Redirect::back().with("status", "Status pengguna diperbarui."))
}

pub async fn logs() -> laravel::Result<Page> {
    let bot_db = db::connection("bot_db")?;

    let daily_rows = db::query!(
        bot_db,
        "SELECT rl.id, u.full_name, u.username,
                to_char(rl.remind_date, 'DD-MM-YYYY') AS remind_date,
                rl.status, rl.attempts,
                to_char(rl.sent_at AT TIME ZONE 'Asia/Jakarta', 'DD-MM-YYYY HH24:MI:SS') AS sent_at
         FROM reminder_logs rl
         JOIN users u ON u.id = rl.user_id
         ORDER BY rl.remind_date DESC, rl.id DESC
         LIMIT 50"
    )
    .select()
    .await?;

    let mut daily_logs = Vec::with_capacity(daily_rows.len());
    for row in daily_rows {
        daily_logs.push(DailyReminderLogRow {
            id: row.try_get("id")?,
            full_name: row.try_get("full_name")?,
            username: row.try_get("username")?,
            remind_date: row.try_get("remind_date")?,
            status: row.try_get("status")?,
            attempts: row.try_get("attempts")?,
            sent_at: row.try_get("sent_at")?,
        });
    }

    let task_rows = db::query!(
        bot_db,
        "SELECT trl.id, u.full_name, t.course_name, t.title AS task_title,
                trl.reminder_type,
                to_char(trl.sent_at AT TIME ZONE 'Asia/Jakarta', 'DD-MM-YYYY HH24:MI:SS') AS sent_at
         FROM task_reminder_logs trl
         JOIN tasks t ON t.id = trl.task_id
         JOIN users u ON u.id = t.user_id
         ORDER BY trl.sent_at DESC, trl.id DESC
         LIMIT 50"
    )
    .select()
    .await?;

    let mut task_logs = Vec::with_capacity(task_rows.len());
    for row in task_rows {
        task_logs.push(TaskReminderLogRow {
            id: row.try_get("id")?,
            full_name: row.try_get("full_name")?,
            course_name: row.try_get("course_name")?,
            task_title: row.try_get("task_title")?,
            reminder_type: row.try_get("reminder_type")?,
            sent_at: row.try_get("sent_at")?,
        });
    }

    Ok(inertia::render(
        "Admin/Logs",
        props! {
            dailyLogs => daily_logs,
            taskLogs => task_logs,
        },
    ))
}

pub async fn show_broadcast() -> laravel::Result<Page> {
    let bot_db = db::connection("bot_db")?;
    let active_count = db::query!(bot_db, "SELECT COUNT(*) FROM users WHERE is_active = TRUE")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);

    Ok(inertia::render(
        "Admin/Broadcast",
        props! { activeCount => active_count },
    ))
}

pub async fn send_broadcast(form: Valid<BroadcastForm>) -> laravel::Result<Redirect> {
    let token = std::env::var("TELEGRAM_BOT_TOKEN").unwrap_or_default();
    if token.is_empty() {
        return Ok(Redirect::back().with(
            "status",
            "TELEGRAM_BOT_TOKEN belum dikonfigurasi di .env tugasku.",
        ));
    }

    let bot_db = db::connection("bot_db")?;
    let rows = db::query!(bot_db, "SELECT chat_id FROM users WHERE is_active = TRUE")
        .select()
        .await?;

    let url = format!("https://api.telegram.org/bot{token}/sendMessage");
    let text = format!("[Pengumuman Admin]\n\n{}", form.message.trim());

    let mut sent = 0_i64;
    let mut failed = 0_i64;

    for row in rows {
        let chat_id: i64 = row.try_get("chat_id")?;
        let payload = serde_json::json!({
            "chat_id": chat_id,
            "text": text,
        });

        match client::post(&url).json(&payload).send().await {
            Ok(resp) if resp.status().is_success() => sent += 1,
            _ => failed += 1,
        }
    }

    Ok(Redirect::back().with(
        "status",
        format!("Broadcast selesai: {sent} terkirim, {failed} gagal."),
    ))
}
