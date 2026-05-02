export class FreelancerProfile {
  constructor({
    profile_id,
    freelancer_id,
    title,
    bio,
    hourly_rate,
    availability,
    profile_picture,
    cover_image,
    location,
    timezone,
    total_earnings,
    total_projects_completed,
    success_rate,
    response_time,
    profile_completion_percentage,
    rating,
    total_reviews,
    profile_views,
    created_at,
    updated_at
  }) {
    this.profile_id = profile_id || null;
    this.freelancer_id = freelancer_id;
    this.title = title;
    this.bio = bio;
    this.hourly_rate = hourly_rate;
    this.availability = availability;
    this.profile_picture = profile_picture;
    this.cover_image = cover_image;
    this.location = location;
    this.timezone = timezone;
    this.total_earnings = total_earnings || 0;
    this.total_projects_completed = total_projects_completed || 0;
    this.success_rate = success_rate || 0;
    this.response_time = response_time;
    this.profile_completion_percentage = profile_completion_percentage || 0;
    this.rating = rating || 0;
    this.total_reviews = total_reviews || 0;
    this.profile_views = profile_views || 0;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toDTO() {
    return {
      profile_id: this.profile_id,
      freelancer_id: this.freelancer_id,
      title: this.title,
      bio: this.bio,
      hourly_rate: this.hourly_rate ? parseFloat(this.hourly_rate) : null,
      availability: this.availability,
      profile_picture: this.profile_picture,
      cover_image: this.cover_image,
      location: this.location,
      timezone: this.timezone,
      total_earnings: parseFloat(this.total_earnings),
      total_projects_completed: this.total_projects_completed,
      success_rate: parseFloat(this.success_rate),
      response_time: this.response_time,
      profile_completion_percentage: this.profile_completion_percentage,
      rating: parseFloat(this.rating),
      total_reviews: this.total_reviews,
      profile_views: this.profile_views,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}
