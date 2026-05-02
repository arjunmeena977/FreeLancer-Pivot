export class KYCVerification {
  constructor({
    kyc_id,
    freelancer_id,
    id_type,
    id_number,
    id_front_image,
    id_back_image,
    selfie_image,
    video_url,
    status,
    verified_at,
    rejection_reason,
    submitted_at,
    reviewed_by,
    reviewed_at,
    created_at,
    updated_at
  }) {
    this.kyc_id = kyc_id || null;
    this.freelancer_id = freelancer_id;
    this.id_type = id_type;
    this.id_number = id_number;
    this.id_front_image = id_front_image;
    this.id_back_image = id_back_image;
    this.selfie_image = selfie_image;
    this.video_url = video_url;
    this.status = status || 'pending';
    this.verified_at = verified_at;
    this.rejection_reason = rejection_reason;
    this.submitted_at = submitted_at;
    this.reviewed_by = reviewed_by;
    this.reviewed_at = reviewed_at;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      kyc_id: this.kyc_id,
      freelancer_id: this.freelancer_id,
      id_type: this.id_type,
      id_number: this.id_number,
      id_front_image: this.id_front_image,
      id_back_image: this.id_back_image,
      selfie_image: this.selfie_image,
      video_url: this.video_url,
      status: this.status,
      verified_at: this.verified_at,
      rejection_reason: this.rejection_reason,
      submitted_at: this.submitted_at,
      reviewed_by: this.reviewed_by,
      reviewed_at: this.reviewed_at,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
