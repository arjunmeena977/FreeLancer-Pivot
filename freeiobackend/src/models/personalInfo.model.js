export class PersonalInformation {
  constructor({
    id,
    user_id,
    profile_photo,
    professional_title,
    profile_description,
    languages,
    portfolio_urls,
    certifications,
    education,
    kyc_document,
  }) {
    this.id = id || null;
    this.user_id = user_id;
    this.profile_photo = profile_photo;
    this.professional_title = professional_title;
    this.profile_description = profile_description;
    this.languages = languages;
    this.portfolio_urls = portfolio_urls;
    this.certifications = certifications;
    this.education = education;
    this.kyc_document = kyc_document;
  }

  toDTO() {
    return {
      id: this.id,
      user_id: this.user_id,
      profile_photo: this.profile_photo,
      professional_title: this.professional_title,
      profile_description: this.profile_description,
      languages: this.languages,
      portfolio_urls: this.portfolio_urls,
      certifications: this.certifications,
      education: this.education,
      kyc_document: this.kyc_document,
    };
  }
}
