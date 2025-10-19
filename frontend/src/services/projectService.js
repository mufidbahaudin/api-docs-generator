import { supabase } from './supabase';

// ============================================
// PROJECT SERVICE - CRUD OPERATIONS
// ============================================

export const projectService = {
  // Get all user projects
  async getProjects() {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          documentations (
            id,
            version,
            endpoints (count)
          )
        `)
        .order('updated_at', { ascending: false });
      
      if (error) throw error;
      
      // Transform data to include endpoint count
      const projects = data.map(project => ({
        ...project,
        endpoints: project.documentations?.reduce((sum, doc) => {
          return sum + (doc.endpoints?.[0]?.count || 0);
        }, 0) || 0
      }));
      
      return { data: projects, error: null };
    } catch (error) {
      console.error('Error fetching projects:', error);
      return { data: null, error };
    }
  },

  // Get single project by ID
  async getProject(id) {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          documentations (
            *,
            endpoints (*)
          )
        `)
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error fetching project:', error);
      return { data: null, error };
    }
  },

  // Create new project
  async createProject(projectData) {
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) throw new Error('User not authenticated');

      // Generate slug from name
      const slug = projectData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

      const { data, error } = await supabase
        .from('projects')
        .insert([{
          user_id: user.id,
          name: projectData.name,
          description: projectData.description,
          version: projectData.version || '1.0.0',
          slug: `${slug}-${Date.now()}`, // Add timestamp to ensure uniqueness
          status: projectData.status || 'draft',
          is_public: projectData.is_public || false,
        }])
        .select()
        .single();
      
      if (error) throw error;

      // Log activity
      await this.logActivity(user.id, data.id, 'created', 'project', data.name);
      
      return { data, error: null };
    } catch (error) {
      console.error('Error creating project:', error);
      return { data: null, error };
    }
  },

  // Update project
  async updateProject(id, updates) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('projects')
        .update({
          name: updates.name,
          description: updates.description,
          version: updates.version,
          status: updates.status,
          is_public: updates.is_public,
        })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;

      // Log activity
      await this.logActivity(user.id, id, 'updated', 'project', data.name);
      
      return { data, error: null };
    } catch (error) {
      console.error('Error updating project:', error);
      return { data: null, error };
    }
  },

  // Delete project
  async deleteProject(id) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) throw new Error('User not authenticated');

      // Get project name before deleting
      const { data: project } = await supabase
        .from('projects')
        .select('name')
        .eq('id', id)
        .single();

      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);
      
      if (error) throw error;

      // Log activity
      if (project) {
        await this.logActivity(user.id, null, 'deleted', 'project', project.name);
      }
      
      return { data: true, error: null };
    } catch (error) {
      console.error('Error deleting project:', error);
      return { data: null, error };
    }
  },

  // Get dashboard statistics
async getDashboardStats() {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) throw new Error('User not authenticated');

    // Get total projects count with error handling
    let totalProjects = 0;
    let activeProjects = 0;
    let totalEndpoints = 0;
    let totalViews = 0;

    try {
      const { count, error } = await supabase
        .from('projects')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);
      
      if (!error) totalProjects = count || 0;
    } catch (err) {
      console.warn('Error counting projects:', err);
    }

    try {
      const { count, error } = await supabase
        .from('projects')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('status', 'active');
      
      if (!error) activeProjects = count || 0;
    } catch (err) {
      console.warn('Error counting active projects:', err);
    }

    // For endpoints, we need to be more careful
    try {
      const { data: projects, error: projectsError } = await supabase
        .from('projects')
        .select('id')
        .eq('user_id', user.id);

      if (!projectsError && projects && projects.length > 0) {
        // Check if documentations table exists
        const { data: docs, error: docsError } = await supabase
          .from('documentations')
          .select('id')
          .in('project_id', projects.map(p => p.id))
          .limit(1);

        if (!docsError && docs) {
          // If documentations exist, count endpoints
          const { data: allDocs } = await supabase
            .from('documentations')
            .select('id')
            .in('project_id', projects.map(p => p.id));

          if (allDocs && allDocs.length > 0) {
            const { count: endpointCount } = await supabase
              .from('endpoints')
              .select('*', { count: 'exact', head: true })
              .in('documentation_id', allDocs.map(d => d.id));
            
            totalEndpoints = endpointCount || 0;
          }
        }
      }
    } catch (err) {
      console.warn('Error counting endpoints:', err);
    }

    // Views from analytics (optional)
    try {
      const { data: projects } = await supabase
        .from('projects')
        .select('id')
        .eq('user_id', user.id);

      if (projects && projects.length > 0) {
        const { count } = await supabase
          .from('analytics')
          .select('*', { count: 'exact', head: true })
          .in('project_id', projects.map(p => p.id))
          .eq('event_type', 'view');
        
        totalViews = count || 0;
      }
    } catch (err) {
      console.warn('Error counting views:', err);
    }

    return {
      data: {
        totalProjects,
        activeProjects,
        totalEndpoints,
        totalViews,
      },
      error: null
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    // Return zeros instead of error
    return {
      data: {
        totalProjects: 0,
        activeProjects: 0,
        totalEndpoints: 0,
        totalViews: 0,
      },
      error: null
    };
  }
},

  // Get recent activities
  async getRecentActivities(limit = 10) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('activities')
        .select(`
          *,
          profiles (full_name, email)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      
      return { data, error: null };
    } catch (error) {
      console.error('Error fetching activities:', error);
      return { data: null, error };
    }
  },

  // Log activity
  async logActivity(userId, projectId, action, targetType, targetName) {
    try {
      const { error } = await supabase
        .from('activities')
        .insert([{
          user_id: userId,
          project_id: projectId,
          action,
          target_type: targetType,
          target_name: targetName,
        }]);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error('Error logging activity:', error);
      return { error };
    }
  },

  // Track analytics event
  async trackEvent(projectId, eventType, metadata = {}) {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      const { error } = await supabase
        .from('analytics')
        .insert([{
          project_id: projectId,
          event_type: eventType,
          user_id: user?.id,
          metadata,
        }]);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error('Error tracking event:', error);
      return { error };
    }
  },
};