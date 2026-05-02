export class Account {
  constructor({
    user_id,
    user_name,
    user_email,
    user_password,
    first_name,
    last_name,
    agree_terms,
    user_type,
    admin_role,
    is_age_confirmed
  }) {
    this.user_id = user_id || null;
    this.user_name = user_name;
    this.user_email = user_email;
    this.user_password = user_password;
    this.first_name = first_name;
    this.last_name = last_name;
    this.agree_terms = agree_terms;
    this.user_type = user_type;
    this.admin_role = admin_role || null;
    this.is_age_confirmed = is_age_confirmed;
    this.profile_picture = arguments[0].profile_picture || null;
  }

  toDTO() {
    return {
      id: this.user_id,
      user_name: this.user_name,
      user_email: this.user_email,
      first_name: this.first_name,
      last_name: this.last_name,
      agree_terms: this.agree_terms,
      user_type: this.user_type,
      admin_role: this.admin_role,
      is_age_confirmed: this.is_age_confirmed,
      profile_picture: this.profile_picture
    };
  }
}
