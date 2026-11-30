from flask import Flask, render_template, request, redirect, url_for, flash

from database import init_db, get_products, get_popular, save_message

app = Flask(__name__)
app.secret_key = "bloomora-secret-key"

init_db()


@app.template_filter("stars")
def stars(rating):
    full = int(rating)
    return "★" * full + "☆" * (5 - full)


@app.route("/")
def home():
    return render_template("index.html", products=get_popular())


@app.route("/shop")
def shop():
    return render_template("shop.html", products=get_products())


@app.route("/about")
def about():
    return render_template("about.html")


@app.route("/contact", methods=["GET", "POST"])
def contact():
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip()
        message = request.form.get("message", "").strip()

        if name and email and message:
            save_message(name, email, message)
            flash("Thank you! Your message has been sent.", "success")
        else:
            flash("Please fill in all fields.", "error")
        return redirect(url_for("contact"))

    return render_template("contact.html")


@app.route("/cart")
def cart():
    return render_template("cart.html")


if __name__ == "__main__":
    app.run(debug=True)