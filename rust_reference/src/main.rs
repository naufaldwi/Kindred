//! Reference Rust (Axum + Serde) backend mirroring Kindred's TypeScript domain models.
//! This container runs React/Vite/Node.js without `rustc`, so this file serves as a
//! clean port target if you run the API server natively on Rust.

use axum::{
    extract::{Path, State},
    http::StatusCode,
    routing::{get, patch, post},
    Json, Router,
};
use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CoupleRoom {
    pub id: String,
    pub name: String,
    pub partner_a_name: String,
    pub partner_b_name: String,
    pub anniversary_date: NaiveDate,
    pub love_note_text: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DatePlan {
    pub id: Uuid,
    pub title: String,
    pub vibe: String,
    pub budget: String,
    pub status: String,
    pub planned_date: Option<NaiveDate>,
    pub location: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SharedGoal {
    pub id: Uuid,
    pub title: String,
    pub category: String,
    pub progress: u8,
    pub completed: bool,
}

#[derive(Default)]
struct AppState {
    dates: Mutex<Vec<DatePlan>>,
    goals: Mutex<Vec<SharedGoal>>,
}

async fn list_dates(State(state): State<Arc<AppState>>) -> Json<Vec<DatePlan>> {
    let dates = state.dates.lock().unwrap().clone();
    Json(dates)
}

async fn create_date(
    State(state): State<Arc<AppState>>,
    Json(mut payload): Json<DatePlan>,
) -> (StatusCode, Json<DatePlan>) {
    payload.id = Uuid::new_v4();
    state.dates.lock().unwrap().push(payload.clone());
    (StatusCode::CREATED, Json(payload))
}

async fn update_goal_progress(
    State(state): State<Arc<AppState>>,
    Path(id): Path<Uuid>,
    Json(body): Json<serde_json::Value>,
) -> Result<Json<SharedGoal>, StatusCode> {
    let mut goals = state.goals.lock().unwrap();
    let goal = goals.iter_mut().find(|g| g.id == id).ok_or(StatusCode::NOT_FOUND)?;
    if let Some(p) = body.get("progress").and_then(|v| v.as_u64()) {
        goal.progress = p.min(100) as u8;
        goal.completed = goal.progress >= 100;
    }
    Ok(Json(goal.clone()))
}

#[tokio::main]
async fn main() {
    let state = Arc::new(AppState::default());
    let app = Router::new()
        .route("/api/dates", get(list_dates).post(create_date))
        .route("/api/goals/:id", patch(update_goal_progress))
        .with_state(state);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
