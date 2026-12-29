use laravel::config::database::{ConnectionConfig, Database};
use laravel::config::{self, Env};

#[config::section]
fn database(env: &Env) -> Database {
    let mut database = Database::from_env(env);

    database
        .add_connection(
            "postgres",
            ConnectionConfig::new("postgres://botuser:botuser@127.0.0.1:5433/tugasku"),
        )
        .apply_env(env);

    if let Some(bot_url) = env.get::<String>("BOT_DATABASE_URL") {
        database.add_connection("bot_db", ConnectionConfig::new(bot_url));
    }

    database
}
