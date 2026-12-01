const router=require('express').Router();
const autenticar=require('../middlewares/authMiddleware');
const c=require('../controllers/medicamentoController');
router.use((req,res,next)=>{res.set('Cache-Control','no-store');next();});
router.use(autenticar);
router.get('/',c.listar);router.get('/:id',c.buscar);router.post('/',c.criar);router.patch('/:id',c.editar);router.delete('/:id',c.excluir);
module.exports=router;
