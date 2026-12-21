// Temporary until space exploration is available in the pack.
ServerEvents.afterRecipes(event => {
    const assembler = 'statech:modern_industrialization/assembler/';
    const disabledCrafts = [
        'space_probe_launcher',
        'quantum_space_probe_launcher',
        'basic_space_probe',
        'advanced_space_probe',
        'highly_advanced_space_probe',
        'space_probe'
    ];
    const launcherTypes = [
        'modern_industrialization:space_probe_launcher',
        'modern_industrialization:quantum_space_probe_launcher'
    ];

    const crafts = disabledCrafts.reduce((count, name) => count + event.remove({ id: assembler + name }), 0);
    const operations = launcherTypes.reduce((count, type) => count + event.remove({ type: type }), 0);
    console.info(`[StaTech space mining] Disabled ${crafts} assembler recipes and ${operations} launcher recipes`);
});
