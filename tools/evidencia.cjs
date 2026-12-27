// Mínimos para aceptar un OK. Un FALLO sigue visible incluso con una prueba débil.
const registered=new Set('U01 U02 U03 U04 U05 U18 U19 U24 U25 U26 U28 U34 U35 U37 U38 U40 D01 D02 R01 R02 R11 P05 P06 P07 P18 X37 X39 X40 X49 X53 X54 X55 X58 X59 X60 G12 G13'.split(' '))
const declared=new Set('U29 U31 D13 R04 R05 R06 X11 X17 X21 X25 X26 X38 X50 G04'.split(' '))
const functional=new Set('A16 A17 A18 A19 A20 G01 G02 G03 G05 G07 G08 G09 G10 G14 U22 U39 D06 D07 D08 D11 D15 D18 D19 R08 R12 R13 R14 R15 B05 P12 P16 X04 X09 X10 X23 X24 X46 X47 X56 X57 I03 I04 I09 I10'.split(' '))
const exceptions=new Set('U21-05 U21-10 U23-05 U23-09 X01-10 D15-09 T48-10 D12-06 D12-07 D12-08 D12-09 D13-07 D13-09 D16-10 U26-07 U32-08 L08-04 L08-05 S03-08'.split(' '))
module.exports=function minimum(group,control){
 if(group.code[0]==='M'||functional.has(group.code)||exceptions.has(control.id.slice(4)))return 'L4'
 if(registered.has(group.code))return 'L1'
 if(declared.has(group.code))return 'L2'
 return 'L3'
}

