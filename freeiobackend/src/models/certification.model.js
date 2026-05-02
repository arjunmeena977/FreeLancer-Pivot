export class Certification {
  constructor({
    cert_id,
    freelancer_id,
    title,
    issuing_organization,
    issue_date,
    expiry_date,
    credential_id,
    credential_url,
    certificate_file,
    is_verified,
    created_at,
    updated_at
  }) {
    this.cert_id = cert_id || null;
    this.freelancer_id = freelancer_id;
    this.title = title;
    this.issuing_organization = issuing_organization;
    this.issue_date = issue_date;
    this.expiry_date = expiry_date;
    this.credential_id = credential_id;
    this.credential_url = credential_url;
    this.certificate_file = certificate_file;
    this.is_verified = is_verified || false;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      cert_id: this.cert_id,
      freelancer_id: this.freelancer_id,
      title: this.title,
      issuing_organization: this.issuing_organization,
      issue_date: this.issue_date,
      expiry_date: this.expiry_date,
      credential_id: this.credential_id,
      credential_url: this.credential_url,
      certificate_file: this.certificate_file,
      is_verified: this.is_verified,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
