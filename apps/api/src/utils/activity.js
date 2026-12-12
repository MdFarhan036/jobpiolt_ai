import {pool} from '../config/db.js';
export async function logActivity(action, details={}, applicationId=null){
 try{await pool.execute('INSERT INTO activity_logs (user_id,application_id,action,details) VALUES (1,?,?,?)',[applicationId,action,JSON.stringify(details)]);}catch(e){console.warn('Activity log skipped:',e.message);}
}
