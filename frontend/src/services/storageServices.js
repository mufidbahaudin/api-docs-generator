import { supabase } from './supabase';

export const storageService = {
  async uploadOpenApiFile(file, projectId) {
    const fileName = `${projectId}/${Date.now()}-${file.name}`;
    
    const { data, error } = await supabase.storage
      .from('openapi-files')
      .upload(fileName, file);
    
    if (error) throw error;
    
    // Get public URL
    const { data: urlData } = supabase.storage
      .from('openapi-files')
      .getPublicUrl(fileName);
    
    return {
      path: data.path,
      url: urlData.publicUrl,
    };
  },

  async deleteFile(path) {
    const { error } = await supabase.storage
      .from('openapi-files')
      .remove([path]);
    
    if (error) throw error;
    return true;
  },
};