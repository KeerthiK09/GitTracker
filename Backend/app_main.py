from flask import Flask
from flask_cors import CORS
from routes.auth_routes import auth_blueprint
from routes.gitlab_routes import gitlab_blueprint
from routes.github_routes import github_blueprint
from routes.public_repo_routes import public_repo_blueprint
from routes.contributor_routes import contributor_blueprint
from routes.repo_routes import repo_blueprint
from routes.student_routes import student_blueprint
from routes.group_routes import group_blueprint
from routes.group_summary_routes import group_summary_blueprint
from routes.mapping_routes import mapping_blueprint
from routes.history_routes import history_blueprint
from routes.notification_routes import notification_blueprint
from routes.analytics_routes import analytics_blueprint

app = Flask(__name__)
CORS(app)

app.register_blueprint(auth_blueprint, url_prefix="/auth")
app.register_blueprint(gitlab_blueprint, url_prefix="/gitlab")
app.register_blueprint(github_blueprint, url_prefix="/github")
app.register_blueprint(public_repo_blueprint, url_prefix="/public-repo")
app.register_blueprint(repo_blueprint, url_prefix="/repo")
app.register_blueprint(contributor_blueprint, url_prefix="/contributors")
app.register_blueprint(student_blueprint, url_prefix="/students")
app.register_blueprint(group_blueprint, url_prefix="/groups")
app.register_blueprint(group_summary_blueprint, url_prefix="/group-summary")
app.register_blueprint(mapping_blueprint, url_prefix="/mapping")
app.register_blueprint(history_blueprint, url_prefix="/history")
app.register_blueprint(notification_blueprint, url_prefix="/notifications")
app.register_blueprint(analytics_blueprint, url_prefix="/analytics")

@app.route("/")
def home():
    return {"message": "RepoPulse backend is running"}


if __name__ == "__main__":
    app.run(debug=True, port=5000)