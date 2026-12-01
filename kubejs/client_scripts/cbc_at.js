// -----------------------------------------
// STATECH INDUSTRY 2 + SABLE ADDON
// CBC Advanced Technology: caseless munitions in EMI
//
// The caseless craft (shell + 3 nitropowder) is a special recipe
// (cbc_at:caseless_munition_assembly). The mod shows it only through its JEI plugin,
// and gives the charged and the caseless recipe the same id, so EMI keeps only the
// charged one. The craft itself works; this only adds an info page.
// -----------------------------------------

if (Platform.isLoaded('cbc_at')) {
    RecipeViewerEvents.addInformation('item', (event) => {
        const CASELESS = [
            ['armor_piercing_caseless', 'бронебойная болванка (AP Shot)'],
            ['armor_piercing_shell_caseless', 'бронебойный снаряд (AP Shell)'],
            ['fluid_shell_caseless', 'жидкостный снаряд (Fluid Shell)'],
            ['high_explosive_caseless', 'фугасный снаряд (HE Shell)'],
            ['shrapnel_caseless', 'шрапнельный снаряд (Shrapnel Shell)'],
            ['smoke_caseless', 'дымовой снаряд (Smoke Shell)'],
            ['solid_caseless', 'сплошная болванка (Solid Shot)'],
            ['cluster_caseless', 'кассетный боеприпас (Cluster Munition)'],
        ];
        CASELESS.forEach(([id, shell]) =>
            event.add(`cbc_at:${id}`, [
                `Крафт в верстаке: ${shell} + 3 нитропороха.`,
                'Взрыватель и содержимое снаряда сохраняются.',
                'С зарядом пороха вместо нитропороха получится заряженный (Charged) вариант.',
            ])
        );
    });
}
