import {type RouteConfig, index, route} from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route('/auth', 'routes/auth.tsx'),
    route('/dashboard', 'routes/dashboard.tsx'),
    route('/upload', 'routes/upload.tsx'),
    route('/resume/:id', 'routes/resume.tsx'),
    route('/job-comparison', 'routes/job-comparison.tsx'),
    route('/job-tracking', 'routes/job-tracking.tsx'),
    route('/ai-mentorship', 'routes/ai-mentorship.tsx'),
    route('/learning-resources', 'routes/learning-resources.tsx'),
    route('/wipe', 'routes/wipe.tsx'),
] satisfies RouteConfig;
