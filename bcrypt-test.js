const bcrypt = require('bcrypt');

const pass = 'testpassword123';

async function password(pass){
    const hash = await bcrypt.hash(pass, 10);

    const checkPass = 'wrongpassword';
    const crtpass = 'testpassword123';

    const isMatch = await bcrypt.compare(checkPass, hash);

    console.log(`Check password (${checkPass}): ${isMatch}`); // This will log 'Password match: false' since the passwords do not match

    const isMatch2 = await bcrypt.compare(crtpass, hash);

    console.log(`Check password (${crtpass}): ${isMatch2}`); // This will log 'Password match: true' since the passwords match
}

password(pass);


