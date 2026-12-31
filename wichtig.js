// Was man in der Vorklinik zuerst wissen muss (Kern). Alles, was hier nicht steht, ist Vertiefung.
// Auswahl angelehnt an den IMPP Gegenstandskatalog Anatomie und an das, was in Prüfungen oft gefragt wird.
// Verschieben: Kürzel hier eintragen oder löschen. Bei Muskeln ist es umgekehrt, dort steht die Vertiefung.
const MUSKEL_VERTIEFUNG='tempar corr proc nasa dsn llsan lls zmi lao riso dao dli ment styh genh stet thyh scp loco loca rcan rcla icim trth pyra cocc subc anco fdmh odmh admi fite admf fdmf odmf lumf iopf iodf edbr ehbr fhbr qupl sps spi itv lc isp spin rot rcma rcmi ocs oci plan'.split(' ');
const KERNLISTE=[
 'kfro kpar kocc ktem ksph keth kman kmax kzyg khyo kthy kcri c1 c2 C7 sacr manu cost clav scap hume radi ulna scaph luna triq pisi tpzm tpzd capi hama coxa femu pate tibi fibu talu calc navi cubo cunm mc1 mt1 mt5 ri1',   // Knochen
 'anginf acro proccor spinsc fsup finf fsub mamed cavgl tsupra tinfra tmaj tmin sulint crmaj crmin collch tubdel sulrad epimed epilat trohum caplum folec caprad tubrad styrad olec coruln tubuln styuln hamul sias siai crili tubisc spisc tubpub acet fossil facglu capfem colfem troma tromi linasp epimf epilf tubtib pesans gerdy emint malmed capfib colfib mallat tubcal sustal trotal tubnav tubmt5 promas prosty arczyg angman procor procon dens vprom promon angste'.split(' ').map(k=>'p_'+k).join(' '),   // Knochenpunkte
 'achi s_susp s_subs s_bibr s_rect s_trbr s_tp s_fds s_fdp s_epl s_epb s_apl s_fibl s_fibb s_fcr s_fcu s_ta s_st s_bfl',   // Sehnen
 'ltat lalr dtmj trai ligi mifa miul refl lial lloa llop lfla lsym lssp lstu lacl lcoc lcoa llag lcub lcrb lanu lilf lpuf lisf lcap llaa lcra lcrp lcot lcol mmed mlat lpat lsyn ltfa lcaf ldel lpcn lpap',   // Ligamente
 'aoas aoar aode trbc caco suba apul trco agas ahep aspl amsu amin aren aico aiex aiin koro riva rcx rcaa acex acin aver abas acea acem acep afac amax athy atin aint aepi aaxi achu atrc abra apro arad auln aaps aapp agls agli aobt afem aprf acfm apop atia atip afib adop',   // Arterien
 'subv juin vbrc vcsu vcin vpul vpor vspl vmsu vren vazy ssag scav vfac vcep vbas vcub vfem vsma vspa vpop',   // Venen
 'nphr ppun naur ntrc nscl nans noma nfac ntri nlin nvag nacc nhyp ntru nint rueck ncau2 nplb nssc ndsc nthl nthd naxi nmuc nrad nmed nuln ncfl nfem nsap nobt ngls npud nisc ntib nfic nfip nfis nsur',   // Nerven
 'herz mitr trik pulk lob lmi lun trac bron oeso maga duod jeju ileu appe kolo rekt lebe gall panc milz nier nebe uret blas harn thym auge sdru',   // Organe
 'hq_v1 hq_v2 hq_v3 hq_aur hq_scl hq_axi hq_rsu hq_muc hq_med hq_uln hq_cam hq_int hq_iin hq_cfl hq_fem hq_sap hq_obt hq_cfp hq_pud hq_fsu hq_fpr hq_sur hq_cal hq_plm hq_pll',   // Hautgebiete
 'dm_c2 dm_c4 dm_c5 dm_c6 dm_c7 dm_c8 dm_t1 dm_t4 dm_t6 dm_t10 dm_l1 dm_l2 dm_l3 dm_l4 dm_l5 dm_s1 dm_s2 dm_s4',   // Dermatome
 'prec posc gtsu locc cocb cain ncau puta gpal thal hypt hypo epip hipp amyg forn mamm mitt cosu coin cgla cgme pons medu kleh nopt chia trop vela v3 aqua v4 plch'];   // Gehirn
const KERN=new Set([...Object.keys(TEILE).filter(k=>TEILE[k].s=='m'&&!MUSKEL_VERTIEFUNG.includes(k)),...KERNLISTE.join(' ').split(' ')]),istKern=k=>KERN.has(k);
// Hier nennen Lehrbücher einen zweiten Nerv. Er darf in einer Frage deshalb nie als falsche Antwort auftauchen.
const AUCH_NERV={tema:/thoracodorsalis/,qf:/ischiadicus/,oig:/ischiadicus|obturatorius/,piri:/ischiadicus/,lumf:/plantaris/,lev:/cervicalis/,leva:/sacralis/,brai:/radialis/,pect:/obturatorius|femoralis/,scm:/cervicalis/,trap:/cervicalis/};
