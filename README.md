# MiniCDN
Very simple (Mostly ChatGPT 😢) fake """CDN""" so we have somewhere to send our avatars and resumes to for our research project.<br>
Very simply `POST /avatars` and `POST /resumes` with `Multipart Form` with key `avatar` and `resume` respectively.<br>
As this is supposed to be a very simplistic mock, it does not do much authentication nor checking, so... Do with that as you will!

# To Run

`npm install`

`npm run main`