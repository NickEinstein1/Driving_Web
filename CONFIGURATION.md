# Configuration Guide

This application has been designed to be completely configurable without hardcoded data. All content, contact information, and business details can be customized through environment variables and configuration files.

## Environment Variables

Copy `.env.example` to `.env.local` and update the values:

```bash
cp .env.example .env.local
```

### Required Configuration

1. **Site Information**
   - `NEXT_PUBLIC_SITE_NAME`: Your driving school name
   - `NEXT_PUBLIC_SITE_DESCRIPTION`: Brief description of your school
   - `NEXT_PUBLIC_BASE_URL`: Your website URL

2. **Contact Information**
   - `NEXT_PUBLIC_PHONE`: Your phone number
   - `NEXT_PUBLIC_EMAIL`: Your email address
   - `NEXT_PUBLIC_ADDRESS`: Your physical address
   - `NEXT_PUBLIC_HOURS`: Your business hours

3. **Business Details**
   - `NEXT_PUBLIC_FOUNDED_YEAR`: Year your school was founded
   - `NEXT_PUBLIC_YEARS_EXPERIENCE`: Years of experience
   - `NEXT_PUBLIC_STUDENTS_TRAINED`: Number of students trained
   - `NEXT_PUBLIC_PASS_RATE`: Your pass rate percentage
   - `NEXT_PUBLIC_CERTIFIED_INSTRUCTORS`: Number of instructors

## Configuration Files

### Site Configuration (`src/config/site.ts`)
Contains all site-wide settings including:
- Contact information
- Social media links
- SEO settings
- Navigation structure
- Business statistics

### Content Configuration (`src/config/content.ts`)
Contains dynamic content including:
- Hero section text
- Mission statement
- Company values
- Timeline/milestones
- FAQ data
- Contact form subjects

## Dynamic Data Integration

### API Functions (`src/lib/api.ts`)
The application includes API functions ready for backend integration:

- `fetchInstructors()`: Get instructor data
- `fetchCourses()`: Get course information
- `fetchTestimonials()`: Get customer testimonials
- `fetchCoursePackages()`: Get pricing packages
- `fetchCourseDetails()`: Get detailed course information
- `fetchContactInfo()`: Get contact information

### Mock Data (`src/data/mockData.ts`)
Mock data has been removed. The application now expects real data from your backend or CMS.

## Adding Real Data

### Option 1: Backend API
1. Create API endpoints for each data type
2. Update the functions in `src/lib/api.ts` to call your endpoints
3. Replace mock data with real API calls

### Option 2: Content Management System (CMS)
1. Set up a headless CMS (Strapi, Contentful, Sanity, etc.)
2. Create content types for instructors, courses, testimonials, etc.
3. Update API functions to fetch from your CMS

### Option 3: Static Data Files
1. Create JSON files in `src/data/` directory
2. Import and use the data directly in components
3. Update the data files as needed

## Component Updates

All components have been updated to use dynamic data:

- **TestimonialSlider**: Now fetches testimonials via API
- **Header/Footer**: Use site configuration
- **Contact Page**: Uses dynamic contact information
- **About Page**: Uses business information and content config
- **Courses Page**: Ready for dynamic course data

## Fallback Behavior

When no data is available, components will show:
- Loading states during data fetching
- Helpful messages indicating missing data
- Graceful degradation without breaking the UI

## SEO Configuration

All SEO metadata is now dynamic and configurable through environment variables:
- Page titles use site name
- Meta descriptions use site description
- Social media tags use configured URLs
- Verification codes can be set via environment variables

## Next Steps

1. **Set up your environment variables** in `.env.local`
2. **Configure your content** in the config files
3. **Add your backend API** or CMS integration
4. **Replace mock data** with real data sources
5. **Test all functionality** with your real data
6. **Deploy to production** with production environment variables

## Production Deployment

When deploying to production:
1. Set all environment variables in your hosting platform
2. Ensure API endpoints are accessible
3. Configure proper CORS settings for your backend
4. Set up proper authentication and security measures
5. Test all functionality in the production environment

## Support

If you need help configuring the application:
1. Check the configuration files for examples
2. Review the API functions for integration patterns
3. Look at component implementations for data usage
4. Refer to Next.js documentation for environment variables
