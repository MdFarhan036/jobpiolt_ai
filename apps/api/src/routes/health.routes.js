import {Router} from 'express'; import {pool} from '../config/db.js';
const r=Router(); r.get('/',async(req,res,next)=>{try{await pool.query('SELECT 1');res.json({success:true,service:'jobpilot-api',database:'connected'});}catch(e){next(e);}}); export default r;
