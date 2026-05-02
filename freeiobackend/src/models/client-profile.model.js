export class ClientProfile {
    constructor({
        profile_id,
        client_id,
        company_name,
        company_website,
        company_logo,
        industry,
        company_size,
        description,
        location,
        founded_year,
    }) {
        this.profile_id = profile_id;
        this.client_id = client_id;
        this.company_name = company_name;
        this.company_website = company_website;
        this.company_logo = company_logo;
        this.industry = industry;
        this.company_size = company_size;
        this.description = description;
        this.location = location;
        this.founded_year = founded_year;
    }
}
