export function notFound(req,res){res.status(404).json({success:false,message:`Route not found: ${req.method} ${req.originalUrl}`});}
export function errorHandler(err,req,res,next){
 console.error(err);
 if(err?.code==='LIMIT_FILE_SIZE') return res.status(413).json({success:false,message:'Resume file is too large. Maximum size is 5 MB.'});
 const status=Number(err.status||err.statusCode||500);
 res.status(status).json({success:false,message:status>=500?'Something went wrong on the server. Check the API terminal for details.':err.message||'Request failed.'});
}
