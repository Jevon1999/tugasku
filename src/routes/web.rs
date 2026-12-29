use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{admin, auth};

pub fn routes(route: &mut Router) {
    route.get("/", async || Redirect::to("/admin"));

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::show_login);
        route.post("/login", auth::login);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", auth::logout);

        route.get("/admin", admin::dashboard);
        route.get("/admin/users", admin::users);
        route.post("/admin/users/{id}/toggle", admin::toggle_user);
        route.get("/admin/logs", admin::logs);
        route.get("/admin/broadcast", admin::show_broadcast);
        route.post("/admin/broadcast", admin::send_broadcast);
    });

    route.fallback(async || laravel::abort(404));
}
