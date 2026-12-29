use laravel::db::seeder;
use laravel::model::create;

use crate::models::User;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let admin_email = std::env::var("ADMIN_EMAIL").unwrap_or_else(|_| "admin@tugasku.local".into());
    let admin_password = std::env::var("ADMIN_PASSWORD").unwrap_or_else(|_| "admin12345".into());

    let existing = User::query()
        .filter(User::email.eq(&admin_email))
        .first()
        .await?;

    if existing.is_none() {
        create!(User {
            name: "Admin Bot",
            email: admin_email,
            email_verified_at: laravel::now(),
            password: admin_password,
        })
        .await?;
    }

    Ok(())
}
