import {Router} from 'express'; import {pool} from '../config/db.js';
const r=Router();
r.get('/stats',async(req,res,next)=>{try{
 const [[j]]=await pool.query('SELECT COUNT(*) total FROM jobs');
 const [[a]]=await pool.query(`SELECT COUNT(*) total,SUM(status='draft') drafts,SUM(status='ready_for_review') readyForReview,SUM(status='approved') approved,SUM(status='submitted') submitted,SUM(status='interview') interviews,SUM(status='rejected') rejected FROM applications`);
 const [[m]]=await pool.query('SELECT COUNT(*) total FROM job_matches WHERE match_score>=70');
 const [recent]=await pool.query(`SELECT j.id,j.title,j.company,j.location,j.created_at createdAt,s.code sourceCode FROM jobs j JOIN job_sources s ON s.id=j.source_id ORDER BY j.created_at DESC LIMIT 6`);
 res.json({success:true,data:{jobsSaved:+j.total,strongMatches:+m.total,drafts:+(a.drafts||0),readyForReview:+(a.readyForReview||0),approved:+(a.approved||0),submitted:+(a.submitted||0),interviews:+(a.interviews||0),rejected:+(a.rejected||0),totalApplications:+a.total},recent});
 }catch(e){next(e);}}); export default r;
