// Built from readable source files. Edit src/*, then run: npm run build
// Logo is embedded to avoid Obsidian resource-path resolution issues.
const MLL_COACH_LOGO_DATA_URL = "data:image/webp;base64,UklGRhBPAABXRUJQVlA4WAoAAAAQAAAAUQMAUgMAQUxQSE8ZAAAB8IZtmzKp2bYddXb3uOIe3CXoleAeJRB3d3dPgDgShSsuXMEd4kFjBHeHkBFkggw22tPdZx3/rvu+k5mqo/ZelpuImAA64/8z/j/j/zP+P+P//5+7F0wIefEgwYzM+pOi/N/rivE1M1PjNdRZHW4s5P9df23XNmnxGAMv+Z3/D/XJF86rF2eh+t1zgv+vw5/dVSeeIv2NTZr/htHJ96XFTTw3l/+uhXOGxke0+OYk/331vm8DcRBtDsX4b+1vHBLvUH2Rz397f2Q8g6r9Lv8zd1VX8QrZfXP4n/pDVxWfcPlYzf/cLUPiERrfU8H/6Jz+8QfdFxbzP3zdQBVfoD7ewP94f1unuILBG8NcGf5RN47gSBFXkvv7xwmkPBHmyjN6ixcHEGx5kitVPTSEfuqsa0q4sr26NvjdOVNzpVs8sTbydXne58o48oXCvRdXRLhy1p8EQC9tyWmutGNjkhAv+FCO5kq8dEYW3gUqYly566Ngp+pM0lz5b8pUQJfdJ8ZVoV7QBuaCXcZwVbniHJDznl7FVeemHhA34h2uUn/phW+p7/6hqxZ/Qyt0a7GxjKvcnSnQVm9uIVfFO+vjWugCrqoLhihMS2y9nKvuaHeFaB3u0FyV654JcJZ1yTqu4vdfmwZm6RMLuMo/MBrKvEenswkWPwVkLRYVshkef0Sh2MRcNsYTVysIa7w0xgYZvgS/VNYsNs3LksArq88eNs7Sl9Oh67wxmg00MjKAW2fddorNVD8aQK0+c4rZVPWDKZAVfGcjG+yx8dmA1WdlGRtt8TK82lfIpuvPxirvwQgbsP4shFPBRkVsyJ/XASnV+OqTbMzf1IAo76aFbNJvNgWons9pNuryGfXg6bU1Pht2bK6HTXXml7F569keMAXv2eOzicfeT4Ul71SYDT26thomZX+g2eAjaYBUp1OMzX5bXTRKPGcOm76e3wiLkp7awxY4uRYQha5+h+3wi+owlDojhy1R/6cDCD29UrM1htc0QKCG3xSzTfoHPPy5W7Nt5qZgT1Lb5WyhOwYq4On0uGYrLe4LO7WuzGFbLe8LOr0/qmB73dFTAU7qw2vZZvWqdnjT9PtCttxV2Wjz2W6239UtoaZ/boQtWOedDzNeyjG2Zb8FyNS9Mp/tWTf3ACY48HvNNp17bgK6qHYPlLBlb7oOXUb9oNm680dAS6t3o2zjey4Flgc2htnO9w1DleDOU2zr+kgrSFH3hdnmIwl4klLHZ8sv6BzCEtXmrTBb/4HrFZIkX72LJbDoUhzxer7EQlhyMYqod1ZrKeA9gxWEDJyhWQ71th4AkvBsjs+i+Edd+AgeLmNp/LMtdqS+wxJ5YoTCjdrtNctkrAdqJPX5XrNU6u6Ykfn4aRbMP7srvAgOm8CyuaIrXAQ+3c3S+WtDsOizxGf5/LUZUtT88iBLqN44ECdql8VYRnVpY4wI1p/PkloNIVpcrVlU85t66FBt2DaW1qWdFTa0eruC5XVZd2RIvP1bFtlf2+NC/bkFLLQ/nosKb2xisY1ubwYJHVaWseDqvwDBm83Se8gDg4wBO1l+F9ZWQKB6TNQswbOa4EDjG4+yEM/KRIF7Zvgsxq80hoCao06xIJdMawgAnX4qZlGu+Nn5qdk5LM16peO7KD/G8qyneO4uMbOMhfq9LFfXYmw5i/WCJCcXvCiHJfuuGu5NdXpYs2gXja/n3EYu1Szc4cnKrXX5tILl2/+PSws+vT3KEu6PVc4slFfMQl56t3Jj6kWf5Vxf7MKyG2mW9XYB1xXq9pVmYT8xJMVtpd51nOU978GgwwoMfp1FvugJd6UmbmGhL7/ZVfVdqFns8y93Ummv5bHg60NdHFTjE2GW/dOeY/KaLWb5L8pULqnREHaCqzsHnFH6oI3sCDcMdUX1R5ewMyzo6YQSrp3CLnFVHwdUe2oeO8XY6rauR721il2jv8HxdNlSxg5yr3I5L0bZTX4bcDWB+ovZWc5q6GhGhNlh/pzmYgIXsNt8oo57ybi+0HGUTWjkWgJjDrDrLJuZ4FjeKWb3GZvnVp4sYxeq33cpdxexGw0/rpxJD83OdIRyJNU1O9SuASeS/Bm71JIBSQ4kdE2JU+G9tyc6D9V3FzvWw086j/RV7FxPd3Edy9nB/tbPbXjsYmO53Z3GCifDXO4wgq/7joYjmc6i8yF2tr/VVY7iOXa4kxs7Ct/l8NSgk3iK3e6oJBdR6HhKR2W7h/Zhx8Mn54Wcw2Ttejj6s2s4v4Ad8L+VUwg8zS449lqiS6h/yAmxvssltGZHrK9wCB+4Ii4erpwBu+O9vVxBB4fEW2s4guUuiXcrJ1Av1ynx7wkOIPgBO+alLeWvZ4Fr4vzG0qceZ/e8sqbwBQocVOz1urKXyi765CdZojfbSXHFbMlT7Kj9JwXvVlfFJx8XO7XUWbEeJnU3Fbkr5mYyl/weO+32Ite2xG1t76AE7il23IvbCdwR18WLUsRNsfuemSJtsxxYdFIdWVMHHRhHd2SK2qNhF8ZcnChomQvYkc+rLmeXR1xZ9JNsKUt4n525P0bKssLujPWzQjaQXXr5vTK2y6nx4WESptixH20oYJ+5No4o8crc5Nx4X7ZwBV6KuTeeV1u26i9lF/9+smj1006ORwclax47+kcTBUu7usJn08SqMzv7E2PEar+74/K6QpVe7PD4ZG9PotR07fL46HWeQDVZyW6/aIg8qbt9x8dH2ohT1g/s/Oe2l6ZG2v2Fvz1LmBYwAEZWCFMUAVj/JkopjIH+F4LkbQcB1o8HxKjdfhRgHiZFoYkaB3iQELVaz0BY0E+J0DCNBLyhowj9ylj4e1CCNBjwaiU/TzMcTvekRzEgjg4JT29E4BeV6GT+Agncz5OcS45gwonBIblJ+TeD4vYbgmLTdD8qcO7FYtObcXFPLanJAQb+sanQMDL621qKzHPQwBxOF5j0Q+DA22rKy60l6BD7tK60ZM1neAx/nCos/QrwgWMTZMV7jBFSvywqqfkQwUX3SkodBslTfQQlihKslZikM076taTkZaDgVfVlpN4WpODJmSJyWxFU8JsSUvdHBsv7BaRbGVrsbSwfYxktoxNTxaMcLrjicunIZMSsLRwFkOGniUaTIsjg+wOS8XoMM3L+JRit1jFoLq0nF9eVo0bsEbHI+o1h86BY1IviBk+VijcYOAuDQsHQOTdJJFpix6nLlUCoH7CD/5MiEN0PgIfuIQ/qlSh48A/y0HYrw2dIHAbH8GOKOOxj/NwSFAaPAVS/Lgy3IghPzhAFFYUQf4Ao9PIhhJ+VBG8mY2iBJPTJARH25EA96KPIfXJwVi6j6BE5aK1hJCIHOYwjSVKgGEdjN0jBACDhhULgbUWSHxNl4NJTSLKvpwgkfqGRJHq3CAw4ylD6iBIAdRtj6draApASAxPdQgBaM5r2FIAjcLLY/pIZTrX93YsnbH0pKwEly/auPwkoH1le4psMqHssr3MZouQE7e5KRtTSe+3OhxT+wOrOYUydlmZzm0Dlz+4W1/AUqOhLLe7FKKjwBwFrO+tXRtUTidZ2dRhWONnW0n9kXG1ia40ZWI/Y2hhkYVvT0JJhZ30YWu+zMrUAW5ZaWf8CbPnFs7HRMWzZ193C2mxlbI09bmEXMrqO8uwrF17WNLKuEMOr7mJd9+ML97MtVQYwX9rWJTGACVuWmqYBhi1rYD4jbLpdPaAhZoNVNT7GEHvUqi5ljD2WblNFIFN6nUUlMspOVvb0Aswsrm1N3h6YOX6hNd1fCjP6BlsKfaJhhh8LWNKwGONsuIYdeU8x0tazo6QY1NxtR5cy1Jbb0X6sYStKY7BNtKFxaPOKBSX+ijarLejxGNpsDFhPza8YbYvvtJ7ejLevW89HgPNuyHY04KxqajldGXBjfS1nMeLwCLupVQg5G+xmog85vtU0WcGYazPqDg06zSwm9VsG3XUWU0+jTpmyl3GMuuGa9uLDTuxpa+nAuDvfWr4Fnm+CltJmH/AUnGcn3lhG3nvtpPk66Hk5wUquYOjdX99KFmEPN7URxeB7no28jj4rbeQ4+mgLGRpBH1b2sZDht791XH0af3bbRtJ4xt+9nmU0LgWgg20t4wUG4MhIyyhGIH7fs4ogQ/CKZlYxHYPKh9qEtweDeLhNvFgBQrM8e8iYwSAcC9nDhREU4iRr8N5mGL7OGkKlOHTIGkYwEFvDn0jkWUKQkXiIJcyDokV2kL0Kin4K2oB6PAZFe7vaQPYshmL9hA10jmERv+BZwDQG42V1LMBHo3B782vJcPwv89uBRzuNr/ZRPGLT8ybpuJNGPzMg1zY7dXMMkd4wu5TvGJEPml1NDUmHk41uMUNy+DGj8zGJvzC5GgzKUwPm5q1FpYIB5tZ+HyrxdcYWHKdhaWzI1JqsZlguzDK1CzQucTVTW8HA3N7UNDKtNbR3GJm1makSaGIz6xfGpkYmlvwtY/M8E+v1JzitMbCk8QzO6xPMq24eOh2+wLy6Mjr7I80rB574rZBxMT6f6GZaiwCKextW9j6EutGw7i9FqC1mVW0OI7Q2q15HIIqDJqU+YYx+yaS8IpD6y6QSGaRLTCoKUwnmlMko7X9gTu/CFM9XppT+K06tPMuUzj+EU2XXG5J6UuMU36vMqME6BupZGWbULoZUxQ3MqDNDdWMz2o1Vc8zIxyptRgzWRuShVaoJ1UGrZ0zoAbTaZkK/o9XukAHloVXZIwZ0EK343TiUjxLiT3Z0iD/RF8Sf8B1xKKtU/In2jOcAXnEgDuUc48kHrFPGsxGw2HgejUPJQKw6pkOI9YTxaMD61niOA9Zi47kiDqW9jj9puBGvlijTUQ9G4GppwHSo+164WhY0HvU5XiUYD3WHq+UGRAVotcyEOqPV0oABqZVgtUQZEA2pwKrFZMLqjVjcCXU6AFWLzIg+gKr5hlRTI9WthkTbkCrdlC7UQEWmnDEbp3xjUreEYeoPYyI1E6ayzYmGV6CUZ1D0C0gdNKoOIPWSMinaClH++WTUt2mEWtrQrKrNBCj9rmdW6qkKfMptQIat1uDTTjLuJviUbV60A50OkIH31OB0h4mlfI9Ny6uZmLomjEwlNykTo9qLkOmnOmTmPU/hUnk3MnTvEC4Ve6ZGIVwKkLnnoNJuMvg+MUw61tXk6v0KSfrLTJOjqwoR6UA/MvoaqxDpLWV2NAiR6pHhBzUebSXjb4JHNcwvWAhG+rWQ+dHwMBYdGkAW2Ox3KKp4UdkAXXsKiY41ICtM3oNE95MlDgEiHbQF5ePQjWSNQ2HoWGt7aHQChGKPkUXeUIpBP6fYRNYiDBpJVnlnDIH2kl2qEgS6zDLoJgBaHrAN5cOPf7OyDboVfqank3V2ygWfEyPIQp+NYM9KstGE9diTYCX0KvQsJTtVPvBUtLYUGgk8MzJspUYp7Gw/m2w1+ALq6ClBa6EGy0EnnEUW+28fc54km1V/QM4xstsbEce/1XIoCjgbW9jOh3hz/Cqy3baH4WZzhvWkTISb3mS/7XaCTUxZkPoebJqSDSsNNTuyrIhWIs3JYWTHSRGc8T9PsKTgXJwpPo9sufMumHmLrDnpM40yNe2Jmh8CmUlk0/Mxxu9pVYQxzyu7Woswu9qTXTcrB5gJZNnVvsMXP2hbNGg/vIwl607+Hl2OJtkX9YiCy7OehalSbPm2Ntl4NrRE31BWRseRZbsiO+8XBpbOZOmNfsKVzWTtVx1HFX+IvSWsRpVvqtkbDQWVwsvJ5jWmLMu2uj6QEmlAVl+7AlHyyfKvDuNJBdl+9e/wZLr10b1hNNnX0f7UATCJjQvZH90IJvndSAJjWHIdieANWJIoA632Ick1JIRPRHGkqJYUeMthpPRKEsPHYeT76nJApSBSfgcJ4jMgkuNJQkoZhgwnSQw8DyEnSRYbLkOQEcKg3ojix3vJwkBqK3wcHkbi2Bk+JpFAVqBHukR8CB5fkEQ2+Qs6/JoikfyORo63AiJBzTYAx1/9SSbVNNzQXyQIBakobOQESCw/ho3bSTDLQeMkSeZ00BgrGt0OQMZvtUUj4z8aMCoe9kSDWucCxqr6JJvqO7zwu5B0JuFFVIkH7UELHSL5rFsCFltIQNOmY8WxcyWEev0JFTOriUjwIx8oDg8iGe1YAhRzPCGh8UDRlKQ0DScmkZwuRQldT1A6n8II/4mAoARf9SFi/0CS1KGHECL6vBIVNRIhTtUgWa2OEPeQtP4bH/yAuDTS8HATiWvwNXTY3Upe6OJSbIg8QQKrxkSh4VtPYqjhYWjoRzL7LjKsJ6FNRYYhUkNf48KMBLEZAAsVVyuxSf0IFWamktzeHcaEQ9kkuGoOJqwg0W0BCdqTHVqBCN+R8LYHhL9aSA9tgwP9YZr43OOjweaWJL7V5qDBKCU/dF8JGCSTBG/AgjokwklQcJCEeCsQRC6RooFAsLqFFGX9CAPHR5AUq9vCKLA9UYyo9nIUOIcEuXkpBvgkykUY0FKWghCwsros0V4AODGChHmo7/z8D4PS1Hil8ys7h8R5+BHX9zLJc/oGx6fTBYrOdnwPk0Qrt1fcQ6SomcvTo0imMwod3oYMofIe1O7ubZLq7nucXZESK/VyxNU9S3LdqtDRbU4TLLrBzelHPMlKcHPf1STRftzFld1Jst2q0MHtIOm+4bR7SxAv9Ypz+4Xk2zvk2MrPFjC6Xru1OdUkTI3RLm13ZxLx7NkubU5Axih7n0OrTmKundkCkvNGhY7sVEDQaPgRJ6afUZJG95e6sJ0dSdafrXBfxfcoYaMn9zqvnNok7cm9/nBdF5K8q+YVjisgcETVntEuqz8JfdM87ayONZA6og1HHFXxNST33nVL3NQ3aYJHlPZRroOK3Eyy7105J+yc9ijhI2p6TcQ1DSEH2HeC75R2khPMaBN2SHq4GyAKTHBHHyS7AqLGK8rdUMEQcolv7/Vd0CRyi72mlzigRMdAwWeXaNfzGbnHjq/95Xai9R0EpQ866HTeTHARRG0fKHM369uSo0yosdnV6E89V0FErYpiTuaAIpcZ+jjXxVxPjrPl78XOJY+cZ/2XNzoWfZ/7IOo/0Xcqy+u6EMq8e6NDOX2bciIU6PiVO1lTk1xprcsjrqQNuVOVtMyNxMitZv5V5j78JMdCoZFbnMfvQddCVGtR2G0c7EkOtsarW1yG/izFxZAa9Jx2F0f7kKMN3fCzsxivXA0Fmo5wFTXJ4Qba73MSe8jxXlSknUOsqeshteq4Y9BvJDofUtf/5BYOnUcuOGnKaYfgj1ZOiBIeWeE7g3AtcsSq+72+K3iO3HFg2DztBPxUh0Sq9lDtAu4kt+ylTdLil3+2YyKijDVR2YuOJBc9MzcmeVuznBT1mXla8MaRo1bPzYtI3R5y1w0e3SZz/tUOi1Tvh2ICpycmuiyipN5fa3H7sRY5bpXdxBe2wmrkwL1HwpKmyZGr3wqiQuYfae/KiNrNzZexpUPJpV++sEzAFmSRW6/2/DotXLE5WeTaVe/7w6J16vnG5ODVBV9G5UoPTiE3X6tjmVR9dy65+8zbwxIV65WiHB4RvVgUk6XoqYfJ/defnSNH+uj2DwIEgZ2/PyVD0Z+/uTlEKBh87rty8dHLPn6nNkFhs0dPiE70l1HPtA8QHI54r0ho9L5RN13bOUiQWKNnjsAcHzmwb+cMRbhY/6rToqJXDGrSMFUROCrvXTE5cV9SwCOQzFh4xJcN/+ShvLeqEVi2WnJcLPSpzSt/vCyBEPPx5aUS4f8xf8YLDQg2mz+fJwz6yPTxYy5LJuwcMaFYDvTe5x64pq4i/KxxwRIZiMy9/JJeiYSijYYVWl/4ri5n11OEpIFqj2uL83+rW6N6iBB1dIlvX+HSklVJhKyJs3OtSv+5a8tQRfDaclGBLZX8tPjbhoSxgTu/1Paj10/69OV0RTib9NJKbTXln49+sU+IwDbQ415tLQdG33pdbY8QNzh4iraQ6FcjBv4rnWBXVe9YYBnFr7ZtXjNA4JswwreG6PQGiQkBgmD16WFteLrs6OHfuyuCYu/Xg9rcYvnrV42uTnisrphVYWT6+LJ5ky8OESq/tihmWvropLcfbqAImds98pdJRdc88+gNWQTPasjoqCFFJl11abcgYXRG9+/NR58Y/q9udRQBdWariNHo2Y3q1AoQXl9QqE0kUhHenE7APS83bBbRvD929fAIvGt8sN0cClcsm11fEYL3mHXQBCqWTZ70WBbBePqNU3TVpvM+eOW5NkHC8voPba66IksevuOiLEV4Hur8YrRKKvt82ODWIUL1tNYbqhq99qI2raorgvakDnurkOiEWqlJHiF8k2Phyi9yonBLT0J6b+RGXZn5+zdt/Lw6wb23YIeunPSpH76adYEiyFeDJ0Qqn9iq9yc8nU7Arx6Z7FcqkSlPP3auR+jf4Nr9lYU+cc81VzRUFA+ozr7drwT0ov49uyVQ/GBCwwX6nxW7r2GDaoriDkv8f4bvx2YkUNxi+nf5JX+zI3m5a7MpzjFp5C/r9N8lvO7Xn/sEKC6y/uSZufr/TO+fPXVCXUXxkwlXvz52xlH/f69k7pjXr0+muEuv4dV33/v4d4Ux/T/Q4TmP3HNzY4/iNVVCy4EXXHjRxZde+8CL4954+JphF1104XlNghQP6gWT0rIykwOKzvj/jP/P+P+M/8/4//+lDgBWUDggRDUAAJChAZ0BKlIDUwM+kUifS6WnoyGkFmiw8BIJZ278LQ4NkPn6YzfDfm9cgHf/lc2kL85+1X7vDiJH/1fGjJf6L/L/iz8at//v3NYpe9Wfl70B1V/ME/Wb8fOyf/2vQF5xP/B9a39r9QD+79SD6DHl5+zt/cf+11AH//9vPpR/Lv9N/dfxy+FPkF+o/LP2P64/tnza46PzH8h6DOy/gEezt41AH9dPO7moZAH61epHgdfh/UF/T3okfWPn3+ufYH/nf+J9NX//+3r9z////6Pg1/Yb//ir/vzL+ZfzL+ZfzL+ZfzL+ZfzL+ZfzL+ZfzL+ZfzL+ZfzL+ZfzL573l+dan7JWZubpl/Mv5l/Mv5l/Mv5l/Mv5l/Mv5l/Mvrpn66sLrpeJ43PfZBpTVEf/2GccJL7hdjvJhWiufA2PgaseMTxieMTxieMTxdFFjZs8XO1WCsS35U+RyzYCoAFbEJ0r2crhXfmX8y/mX8y/mX8y/mX8y/mX8yyT/N4khclhJXFFjiZL7xB4DDks7pfnIRRw13kwrRXPgbHwHyeMTxieMTxieLopU//xCgP8hW2gnMG3c1GFYva6/8xwievBbFL5DhrvJhWiufAfJ4xPGJ4xPGJxrxyXb65p3fiMhLxFBtMCAFtbdgKAbAfqjRuWpSPSHDurRXPgbHwNWPGJ4xPGJ4xOJrjhz5fFuwvqo3n2h+S0sPh7dCSzITeKzyGDtu/xN5MK0Vz4Gx8B8njE8YnjE8HxAEGsRfQc0BlGPP9gPNEHCv6oJeugNdIKpVGwtlxEz+pcWx8DY+BsfA2NeMTxieMTwm1o/sn1uLpAJrGNhuG2UoGkM738TgSmLHWOslVDixG9TdLC7XY7yYVorntzE8YnjE8GRnQcwDqJOv+0qs+uK4D7Lmb8rFrbCRlYaNrt73V3F6FNCkwpUptScmAteV3Vq99cYnjE8YnjE8YnjE4muK+WDTYSwMJ5GYs/KGAB2zhAMwzYhPn7SmH3KvagAqWR9X6dwtq9SHPjdflxseKMlckwrRXPgaseMTxieLpeL0Gyap9s3ect24cBysLkJ4xEUZXMTSbQpSjwnfsLL3EliB4MuFVoTHUSaQ1Wi8XmX8y/mX8y/mX8JWBVvghIjug4pYNhrTJibS80L9mnWfEaikq9kZKHU664Q4ws1lS8bsjX/levCwMUfbpInjE8YnjE8YnE34fT9y0EzRIKHSW3+vHqo1tW+HnzsILwH5AzK7slfGNDMIMC9kGUoPQRNCixFeK35hOQ7q0VzXjE8YnhM95LR89MzSlov8WhAdFGUkhyno1tP1QL6mh8oBgKrqmvucKL5igpMV7/j7cMsUcsj6fu3A7tbfY+Bsa8YnjE8Ggo6G27SPvEYgcwXmiSqRgM4YMuHF0EWtNEqi4Gx8C+taRCt5SmD3zQ2MzveBykdsecfdIwIcatFc14xPGJ4NMWXX3+hOLEJsyTBphfqiReiEnVdGkkiXbhGUmKGodDBGG9HwMQB7nEV5qse60tHRmMLkNJ8DY14xPGJx3j/OrPJ46uvyMcjHC8CU7XQYGrnIN9Po35Gk0/57yG+BfhriBdEQjthdkLJMbw7bji/vy+akqm+W0KhHMANyYgtkjarmHR+dGJEUEmpUZNIHiy5Gn5UgnQ3+ZUCRKaFFRiZJhWPkExte+WzaHA2r7YEt8xXFEnBLYOwP7bTytU6H2VNrrlpDHQ73xA/zUUoJ1Fc0S4UKiFnqNFC3OO4x4OppHtPtEgP5GmIFICHp3OjSDezjKfaIpMJul9+BCZgG8eRB/EMk+Gu6sblKHv6A/74QeQTG2HtM1TTmfZ7XqcvAqLxhiSMBdA0gcertvUOLQ5Hifo5OCbN1gcw4BvwIKKWiW4xqhb76a1ySRJpC24wxtnZpfdoHZcMMidtjrKpvrqRrq0JGx3OOtk8Jz3wFTgZWx5nd71SxFwlUwcWhyP+wNK454R4NJu3FNlVVHjy5jcrDxa9+gSyvZFFJ2XPTkJ23KMpEFNt5TRDwNWPGJ4NNYrUrxvNkfzS0VandUrFdGv5jZ8KizjB8LpSd36sNSEf/r8YAVibKPsfst2+o35ofy3R6abU4jWwbgPk8YiT3acnM5pVMhFQaH66d8XZlq2GXRp+eBIt4vaD+QlVW8mcl+S8Gf7tUZFOhmTqr90Lrxd6mjbi/vzL5nmv1iRGsTQXDSQzq1J5sPQ4OBaAQzifphx0DPejE83JivB9CJD577fy+bmKGfK5mXrooA4eF7YezTYT0/AkkphobG3xnGCbqhDOkiq8gsRN2qNbpm/a5DgvhxP203CzgijFkrrRAJ4uzggjtV/iQQg/7RvAZo9CF6rbSmC4xF/LSNvNLWOufH77ZrnoqXcOkjc+y5FgX+c778nF/Q4KJtMpt4R9ItEP9CB7WHbRHUqTAwIUYWwBLMPRP5GTgylkDKkOPqeH/FLpNdOtv3ZJIUUQaAKFSjICshwJPaU+x9qM2fNGJexi5bF5l/MsKwoVEh+eUIWB6zlcYNSUuVW3ULM57SRYeigI/ToXItue7bQ68TiHLwTxrl9B8x9E5AP4KsPE7vYi+TxieEC4GHWytVnte/sF8HxQgyWXxzSykwT6cuArahNWY0y62uYauRsHOsZIBbfLJntOtNe5ZXBY1UunKQB79EsiE24v78yvLxPnOfPF5twVyTVB7ETRZj3Zz9MkgUOsqKXdJpDEYytihKMMj//6SIjBGPwrl+L3hLeBg6TqG4FcNEnmsqIi/vzL6CfepOe3sCnCAwZlXWg8iYyloXQRJbTzShQbrneI5u6N8fRPiMaupNZGfb17My3Khmev+gLbDL4KcV+rbmOX9+Ccv3wVAApoInVF1tlQsaxS7Ye8zJbaFxnaXmQm+H96elPungYYS4rutvC1KAJiX0Q+GU8/JNCMZQaCY2w9mw84AjFn2V634wtxwmEwUkIIQ87cUoktgs7/zFP9F89994R5cz5Cu9RCemzlY6DiqOVYqxu3viZbYR7crSiJ3q9QWrTUuoZSocNE5/fmV5r6HAFhnOZnozjBYaGCgAjymwi9+tNx1OCqpGPXk14eJhSnuDR8HEB4PzEH0mtTQ1DMZqM2yeiBcbYh0HaWhKjRpd5J73QZSWQ/jHn4Nfn4co5Ph8ppYe0zW5Ur8R1nERo64IJc7mYNp9p1eTTlG9huVaJ9yuHDEpoZToe6It+p4k5axPBHdcpuL8J7RFszQ69Vhex+G3aMqZCdJE8YhLOFhb+71K3gyJHWe4cscTBXgyKSJBBxXXrpOPfIJwNiZlZ7WX2OH0Op+hj1eYqXJp2m7pZEOvKZORtd2g/35l9BPD5VqCoH1HG6JjXbaS7mg/+9GIK8CZRD03bChw13jbynlvF3nU8p4UnoeIAerWDmgcSI/3P9F+FNTcgW9hGJ4ulBSmxckXC1HG/yrzdpEemzXhAXmcEQyosU7mfwvw8aJznS2sG1sBhmfn2nPj/HpJaq75T5ml8hcxDN2EXXrgYdT9nNWpAARb9MsPbLBMTt1r7UkzlXwko10qDmQnhILkfD2fOL1FClDklk88r4d1Ze2HtM9pZbFm0C3Wc50QptYhaB4YcIjUoLVGSedNDDzVfS8CfeI2Zv5re2w+umw2nvXaQfGhVRCSRPGJ4xPGJ4PWVnuNLcEYX45cZIC0QGMgBkO9Kw16TS4GOKgGRK3Z9SbIfAUUAnXA91oAQWQBZ3/H+flaK58CsUExth7S1zwoByKmWIM/LHBAhsasOa9gfg0f/ftqsZH1Mn1MG8jWcLMNnWs57r/xQcIIxJPLda82rST4bFSWHtM9pnpcJF+O1kX3rfIpkubpUZhX2PqaZJo1vrb2PI+n+Oe2AJ/GnRBKBPyK9pjl0FVcUweY2w9pntM9pntM9pmw8qPvWXhjQKTaxX+FykltbxznP18mv1G7pGYcCJ+7tuIFiWDiRUs9J8Gjf5PwQqkhamxBRyTkggxth7TPaZ6XCgGCZqp6EyoFGmHI/ohv0z0hgaEbBUM6qXDtYaWNJ1PwHX3T3GTXS0aagGFaK58DWFyeMTxieMTxef8l+hpDLxZkFUyJQm0MM/0vH9Z3JgI4/1fsEgcp3/K0nqOE9X9jArTnNyK4FzS0JFyUtCRca8G7CMTxieMTxds+MbhabB+1CVOg1Q5k1S7LSRdglSFMfrR7F9JZlb5ra/Df/MHOPBaZjnZisW3hZNL5Donuo20z2me0z2me0uinm6cw/7xdeHazORQJBnUx8sEou+D+Lk+4eBZ/7/HNEWItr7tICe4jHqs0/OcS4L+tmn5zid3VhPsivvF5l/Mv5l/Mv5l/C/YYv0WAMNUyozT/hlsNQr8Qbsvducbhya8NqDuJxO7qwn2RX9bNPznE7urCfZFf1s0/OcTu6sJ5Oz2me0z2me0z2me0z225/Sz+ln9LP6Wf0s/oYnjE8YnjE8YnjE8YnjE8YnjE8YnjE8YnjEIAA/v4F0AAAAAAAAAAABFQxqLiYP4fKHiloTJWlnMTA+Izf/hU7lHUoy1jhJIflMyHTmvgym81J8zeljC1J7OMFKlgSI4OO31eMHLkAAAAAAAxNTru/E60we2Y1KP8Kg0mGiXVKGJPQ6rqHWcMqXfp6J0x4C/yl0IZ3P6yA5AiidwbyVYTXLEfvogDusOeBZ8QeXn2pBxdZ1trteuB9Yguw4+FzznCuv1UzSYmRgHbA5kkoNqTwKTFJVtvthpAnO9S2Jh34QLsBEBioz1ipSjoVsFhrG/OJGOnt1fw4gkHCUwLJabAAAAAAIq5xzDmm4jXQGAGWVVIWc7N9CDss6G3N5NCDw4RBsyjmgNxlPvH6h/eDRfm3mP7U3KC49cY8Gxed2Txki285QrYUFPnY+yYIHpq0kXr3wbsczdeEwB1JcDX7KWg+GhLSEhgmwzqnQAtnjfu+iMxta4DJ1UVtUWtthW3nGnEzIARihMGDHtXxquSPEwKvJUP0AAAAAC/nBQKwZYZEJK4QxFlZxETCgBybyKgVx9gOzmcyVRjIEXnuHNeXREtZrCmbwdyGL08KdMWlLS9VIrY8oXAadXQQonMeXzrz6/gZWySHb/EFDAGCcHzbCFtArtFWHdQEHfsBgpT0HATvF2X3sw5gcU15XUE0pcaxilhstyg7XLIkjKaUH89uukvqtMDhMRKFOUGKA1RPtMc+a741dj6CvoRVDvPAAAAAA+1zLUPnl9eLXL+UgD7s15YpwIsSNtx5c/EltjaY5rpCq/e3TH2HVEC2r4OXQ0vPVjNuDx6SACvMaeFZ/Ib/XXcxaDZBhM9rto6pKCmr5cbEQLJcJcNiUjxVx+ssN/w7PWaug3hkPvnG/eEKnw7ORgvxkQ5fvJacveTZgMjVcWnBjrVShGDM9LnPJNk0gAAAACTq9zh8743+wELxqEm5V186J4wCRybGLfIzjXMjutmeyJmp91DTkFp7SCDG+yTvoj2r3T538WmkeSJgvZg+NA008KMmC3PEiqXhu1FiPm18G1NDRk+pukdSBBsHmB7elCRQCX1FpUu+gJn3gSPZPfWA5aV9JpMMnbxwXD1/lz9Ri26kJn3Qz238RLI8zgx1qpQjBm1q2pahorbYI9gAAACDUNh3HjLLPAW9mHahw2q05Q81cAQGqQzNgTWqgwGTY65PWgym/sQWr1CnUx1SbHpq+XKhhNdVx83zdRf9vO7wTB6OYa060L1ioYWk9q0OuHijKZUfNxQfa6rX4JEmq6u1qsLItpKtnQYZEX5bfFJ1o5E5SvoAM1qAyPCXfIO3Z38RLjyCyQaP07UuifAmUW9GmZxy9k91CMKX9BTi8TosdqJUYAAABKZPhnnRyOqileAUuJ8nnE8WJy4qqqPys/MzvzvCn6Tdn1Z96333/5nQCkQMIQ9OkOFM5ZA6M/ClrRM3mfckAVBRGJmNzLHT9Vh88++SniyHtCIGTZ5+HrmxnfJUwA9MWLHYRAJ3M7addQ3JVaUAdY9LdoYC2xHyo0vIcPWlGM/5x22IOlx/XeJCUXE4pUrWEXvibMpiqHpPc1VS7Ez5DdR3YHJgAAAOKoBELJ708wbsWBEbfM53UP7todBS0Y9IyrjFvudkIxoguBD2KjMQaQiJ+LateJqyO7xiLKfpN3ajrfWV+2d8xdW4u/hD6bL3AO6/hgOX6T3Wd9SjaaIkTA8kUwiNeK9f1Azq9Qnabo50cUTjdHjoOIj/5BVHcygP55oGZcZ71DSV2VAlixcCMdyHYfePP8B50s1USDHHfQ8nUmMRE4BVdfY5CJlTt1/7btxf0dc5+l5virJXAox5eAlggAACVmCwNeU3+fQV1b25UXvf9+njN85HZC2WxKpbGYTsZbFd6p2SjNMj1vbbFXvpk8IC+9anG4igBCWpG2yZn6+y8ifdaMqivKKm6W6sakdpGrZBeX3MJujMrcke79fCFVdX+6ODAURDrgrF/BcFHfuzLkF+u3KLinlrsu/wiur4rEo5D7r3wgJifE1gHHykxuIQBNFjStJICsC2t7tYO82hqG4NN9Pveohya/OshKWyQVNMQodE0hz8WxLAfClOUXvwxvwlX+d4h/C+xyWP8tnuG2fPMTKxJswF3UZDfKrluCrAcAAAFvIfpTrt2MjgfLtW9lYOQ3K4aroCeMc91URh/1myr5r4EHE9SK2vFKmBMVhZNZNTT3i50tRjrDf9VmilPcNZh7KhsOgzbQ2QMnrhOx3JGbVrZVBoaGkCskwajc6aUY8bg8IwUQmLzz4TnJWsh6IGNjcOv3gvK4x/SFLL2APUZ+ICC724UlpSRBMi+Cgcc5DcnVdQDQKF8gz+a+T+1N3Gfzyqrvg9h/IQYq5GhcEmir0xYJ6UAogZOZorRLr9uFRmQ2sHf73+Vx3miY/S1ZRTtlusKgTTwVki0gAAOHegQZc9PnfejrcpyLaQFfHwSMSptfW7TF/cOyztPaUnDiWp2i7gHELmBUsWvi/VvT2nhZrTummF7g1hGIStE3X7AIUflwUdjNKIXNMA3qLKl9tb6X1hf8U9Gip3c8WoCp8VVm+cEftMaWiSyahAIs4a5mi2KxExSNrNpFn+PhO3lD3NJVDIJ+SrKWksLA3Yy9YgGoqGf7tSHHvF+/qHH+91bEVil1+R/QKDzRYz7G0EQ48NuVkbpcWg06q+/lcZttkvlfz2X0cXl9pPmj5OnHvkKQAAAW8Lxm1/lwEvVbbyWw+Sbl336WI3QXhMj9v3CYJz6fcBoWxFgzVcCG6Ia6D3lcl6SXq6GeJnO3gfwbRScmDvCl9WDwFONQYK2BkYkiZ/0/LF1cncn/i3QQxHLvqjYtFboB9YVFspte+YoZbos5/UH6C0JzsRg52hVxOP2vGjUNRJ+HBWvbO2AyOD43WrDaDRda+YTYyDYsu/Uoo7C3ZQ/gLyICKuT/LoEdyEhT+mt+L0xG2OXtvme1glMM94vmlTJYFNyAAALmwOOrXr5CCOYlRvKb1xxCGOtLl9Z4QczafwWXP3SiiIqvyhQ+pNl0WsDNk7lbWtz9B6mQ+YCPABW8XtrFynWIIMWRVyXksl5zS70HgsK1BmDX6YRMuype57iX3+vQYAgvxLYlheFLVUsFy03NLp9dRs03KlHmjmnjSn0YMRH258DCpiEvgFKK7hyx0+PPpAs3acLFXliPBHKjE1GbZukxKE/8ywMrET8/vF85MTZ/wU6IVrrB6DW0AFcud3tB24ABC3HlR7TpDOamacKhCDGBBJX7JPjdLjJ2VaLptyAs3m4Aq1W5YCX2Vx55l2YBG9kk/iHj5KGu9R00fqElibsvt6ZyTgDYms9hk+WGsrQB1MNSu9pe7/BxpTbT/w0hVCXp/C4vEh4kpBz/+5VNyFGAlBmmLbay9LkCPGq6NE9DllLbc0Izisd5Nc4SfSx67J0rkiDlSkkg0uTb3kKHqIDoyOM7it/giVBBeQJZLtTmdS8TCN5KQEjlEm/7fQeuDUrjF9R45xAjVZY0KrvKPKQAH+Qur50PWcSy3aGGWgFSqPuEWwYexOkPSWCSm4ZtO8gtleLDUuqTBKAmnfPYNq5E/gEJteO0GtG4svmj2FMNb429LzanxpWpQ13dmc/JiERld7rQu1CWA5tSj7Ut1fGTUlmFenc5X5WhjrXrPGnsafiv4c+7oKKB1R4uylMtAMZilNEOaCzMkl9xGlfpOTa35xrP/kc1Om0VAFqOygt6bPKs7lipQvRLwPFbppYVDdkdbvHdC3G4AOIg3qAC+swT/lCRb7Oe3at6mzfvO1SWBQ24RZxES7h/Lx8vEIzKzlKKmxjMhft3PbKe2QMcvBDi3X3xkXdlwmxZBLTXGHY1vceWhPDLZ1I1eogij4IknoAsXMhPq/GgBk6dWsCDLNyIKEmW//aRuvpvNWZtb14LQkAozqOUyF2t9N7phF9BTL1WBtrR3lo4vV79ikSAsk9+8y1kZwfUkUxT0lJnbpo02LxqBBtE1bblQvvwk2Cxur8b3LBQhmaa0IwABSUxPFTdrzA1JszVKhcV3hN1vKeUe/v42RoOr/g5YWwSh6+sDRICWxRkwgd260NItRYmmKZKTi55a211MnjTuLJxWmYty3wRmy4g3FezWZWi5o5jJVw/uvpLSV2ozyhMs3ggMzaloFXH1oLbvxrkixUu+3CPMg3WeJxGfBIXFGc4EEEDySwWp2gfPahGIe7p6/hAl9DKCzwbgfFXSXXZ0c3QAQNE/wePYfIchVkqaVhc+VDgdAc5R5UkBnJuFtm3h8AhG3vnIj/1JpRoZV5h72AJhdaN0Y0RWU6gN/60Lg+LFGE6SKr0fAbyO+CCjKFKdIs+QZQUM2Hnbd44jFGbQEPQH2TLEJOp6n1TZm8xBk+bqmRynXI38Ird/1eaQZtR/XPKAPzkgadNj/qbgAJrOUcNwzyoRac+vq7MAaqn4mrEia6kfMA/0pi6aVopDjU/BGSYy5sLlh76XjqWB6R6TangXuvZF9l2SknrulhBq3wb4Ok12sVk3/+ukUM0ojRCEiMR1t9tDBv64wSjWkNf8OXnt37VkWBsgFjPVklawYdX5OisUYEcA4/j4JXcGOO/c6tVBIXEaXNs95/hLcceps9BjQ8tbAmuAd15po+DntV8Vb4gKIfdUhFtCGV7UAaXBlVFP6mu1Xm7/IRPrua/OfaAbPs8zuSe0c9ov+gjlGMpmZtwhZaqFCkLl1IyzpLBJTwtzriRVAveMsFy3K26POf/xNFuTZuJ0RS/b4iknUEVVYjKi1lUC5cs2n1PjiAimEIzH8XOTJV9Gbulb+Yco7gGRnvK9uK6/1lHMNZstSfY16f+2659+lT1gi8aQ+vkVbOLlOFMtgkza/SxVtmsAhjNdfUriAA4c1Wf3Hf7hOwEuJ+sp42TP4oVzBWTLlwMNC+BmPHVDzLb3zX5dTuu3UuaMoEWOctmex3QYgbw3BIbQKoIB4H1K9At7S1atqhuHc718CK6kBa6SoYL7e57gQANUsU5HQgtj6vZy7BqB7EuGO9egrPTFwGlOt5hX6haIKn/IvZWP2ts8AlQqUzQpaoFjzhfFuHCGu5nH5zFSfqnCilkST7o1VwXR1omp5U7G4/zjunhMsl9zXuJNRHJYK++pE8k8Lgwcw6D8/PWh0zQef7Nl/sqAv8tuFH7zqw/qUVLKkwQHKEYyjrJ7kuCN+3fqaxPJlm5r9IeDVruF3iMJH+wHcxuNB9agmuHsMEP6D+4h8ogfWc7kovuZQBgF+S8ChCIXfUNkIMNwNMT62OC+q6kKuE2CuxEHAhpoWTtIHl73zXsDyJQkt6qYQhTKSysTl+a9qyAATd5cyrTYdWCypsQVAFb6hTd3GIL4ylrrA4gNqWM7w+T5WfVeNkhj9z873iaZkF1Dj7klkFq1T/RmlsoLHeyqiW+352RhmqgL0rNXLrMPw/DDE4sbkz2faLcpNZI0bniaPp4d1S12qnVEVDv44gGE8xiT0tiE7COAkhEDq3AVsnlXuFfK+EX/2sRksbJJUwg3wVeT3/bnAZ6xp9pq+JRJvUey9mGKmz8SrYKeOChiz7NVfuTfbV327uV9aPTwwXUo15Su8myZOvdwduI1az9Z0E3Vzu62T9IW9792OYMcXtbtn+29aay9J82HrOxy932Ha5V0PPjMH6DAUVYS61NCcM98LyYzGPqiGTbFAnpqgWYmb2plErAMs//MZ+tF+Rbpmj2JtHleHY1PCxkBs+HWl5o1OZbLxOB3Zl3WOsr69w5ly+S7DpJJV6TpDqQSn1kTcfDw0Z/1x2RutGRwQf7Ks1RyMPnRIq1PNeT7xOi16dxYitgfz2J5WkFeHcSkDlnNxynQCLwlMiFoKVeSd0IQxseb4AYcUeP8dPpOgNHj1UEOwFSkph6qlGVaHwlzYtmTEwgwolW08xaDK0o0wgOZvZ+7ynfOEItOcnf8u0RJ7TLTubAAI38hd7wTZxT1ShKFdAPWYhArSs5I1BcmhwmtQS8Dd7XcqDwUDqm14PHsOywlB67qVkPAeFSQadFpze7a+trn0fYtRoSpJpntrFzrxAiaTLZ0oNRXLJh14reuDG5bcaKEZGF4OjrA/u9xaSq2ZqZP0GeWI2K5KD+HzEdhs7Xa1JBPQPoRjE50WnX0tkcwJsQ1XLLtduHLZK0iQ8d5EnRrwqF0Swj49qQtQMVCLHwNZz6dB31HDb9bArqnljbvhygWSHj10lMVBb48+hV6UI4wn63mdPv3o76Qu/JA06bJdECARq8u7JDy28gz1u9TrDdFpjESuADoznXCSj7TN/YhG4EeXqndT42xesh+8giOT5ln/KzDFbqKa+B2lMrHaSQM0ImYCL6ofynzweOf20wi1bWDQLQ5+Xyf79tKTkv5VkAQ0RUM7ZpzaQTeYih9WR6O7qU25s0avvxH9KsKvBeslQBa9hlywKEdT0dGXrjtCtjQ43YmfiVHoILPl+i8/avdAXlCH8HdUf+scEqnWBRPVoT29C/U+knMw5P7VP0Xnd1FfNXGJ3KhWSgf47/LenZ9pyBsjs3/H98zX5DWMv1UTdlC5d5xTofcopf4YxC6JlY2qwnSjHXhqHk7hbRRG3qzT0XgADsr+TlW5ycgNog7+uHLWXfmXAL6vTaB91sWu780CizRJrr3qr13oWLZiDXCHdetwugXE4GikUAaMttJp7Mxw9NpKf7cj/HNkW/keI2AJORdL73A3YeTdik5MAjPJY/UlaoW4mGzv/mRqQGPFl3OvrA0uCCoaSXhaP5IpM7zUy+GAZuBjCnIcpz+X00fbLdPyblPUFdFRbiwGf1wWHTpLrKm/380Yoly2G6IE3dt8ATjcmzOl8OwJsA3CYyBr1hl3ucVEFTQD1ZOXzehZNHsIb81FsG1W95jwZsai+CBFTfT5HxwF+ZIxfI2JpAZfSuDRfjQrfKyAXKtV5NcS00NLgIO3n5VKhDIvLzvhfq5U+Lc7HPKhzS/9SCSkOR74q0B2XWRqaI3XgmTaUqjawia+eZ9JDLw8IevMs8k8Z83KQNNj/3PpKxwfa/EUKu25lJa863LTZk/6TU19KMonI6fpGz1TQC+D46bfDjh1vLa+Cvf5SIOcPeJMbyZFAS9ua02HW3quMuJTDY/UyCHot/2yLy3DlzmiSYj2JRkZp/Bk4FjONS+yb/T1Z8FazvvA8UYBVoVJa8TWqEZTZJ2vRXGuNdUzmOAMjAJr2jIS0Wc/XEfLXcD5vfbpHzH9U7RUfVp+oH2dJYUDasFJkwB0zo3XfrBgJ/3/qvVLlKjuWORR5fhbsCLecie/61PxPbWf65zMYT5gAO46AZ3fymz7qVPEvGme5Ox8Y2rloCW407k5pypKVd5alf8GtY0ltAWQtqzCrryjdJAblxDNtqn5hEFTg4+hBw6a4D6P0BRU+a+ZpnX7wDkmRgG4YZhh3ioMHbH3Ki6dQT0RjxFEUiCd6i1GLZDuUXGNdFvmqtSzbebwcOzStI2eoYOY4U9aYgaKUC5nPPsOdvBQHqZVMF20YEnaBbVvq8l1IRuuI9lVPK4MlK4q5j1YWWS9cUuaMkRMZmts+6+IgZSP5vw4r3jdyKMXQRH4C+ifwRhhW+an+EWFzHSUHvM91ZHIf+tYZeGAkEK9wCMK3rWZGB69s280xl0Usp24HtQBTtGRanuHb7QhbwrxH9s5SwCk3TYa9UvRlvK02/geCqK52WjRiyyoqTSHhabEkRBs3/PaJ/IRu0E+wey66TceAnOUkUZ+jUuNFRBfNbEGmSw//uWKcOa7wWtT1Lm/5jq/Y65Xpq5KzaWEK2bGSlIOBe1csDBVliBIJQ2rpCQQY4IX+sHRqNA6Uh3gFJ55Jx8GQLWdPd+JAT6j51GBSIwsBxyVvkQW3/Pk6gLagxBBkVrO/CrKj50Rj6ETTrmROBf++anWESYbwEXrmHniYdOih+CtH0BYMDsdNApxD1uR7cpAFFSXfvX8awWw/5vjQZ3P+ER3l1ON56NHJiUOgYglErtHojmz6tV7vVeLOaNKGb7hEmtdtKMT3uB7WikNqMhcGV15O30AJxAQVmes7wTqs9QZ4nHXxH0o+4c2Dn3XW7JmEIIprjBL3JGv+XmfYg6kWU7OAKkLTd0ZLYn4EurgQjBUQ57q5syvZP/gdfoW+1ysB3dWbijNLzMDia9uS75qpglMKzRBr7knyR/9ut/PFFfw5DXymbOPccEvBoMnclZZH2L6T0rggCBgXVxlqjkVWk4jSnkfzHcsP2vSjIqn6F1fcMbP0ZF1ucSXEBhdJyAFnztxKZmSrcNkOsO3cvGFJ9bFIOpUEfLLT4O8QVmmU8ZDvVu/kuCECidufOEHQBSSsLLckH69zagXju0c4cvw6dfbQ4axrh9jK2949rupJ4/cL0feDXJ1WUe7Jhmp6iS0gIGkU0zhl0ExORSqdvYaJn+wZ6jgcO3d7lHJ3xQG3r8A30OUwnb4HsFkjgh5NcWn3xaJ/PrOIELWo6Gh1tg9r6CiZ7W5J+E+S7jju66nKckacTJqR61wZNb+EQne6rj6b/zQwkYK4c0n8r4rWnHYLwpGjRCl5W41ve4lrchK/U6uUn+91ic9kz3RV759G4qIp7nzc42Rrf6ADmN1qupuOEHqEAf1GBfFt4FRLCbvY0qVyJzr1c2YFzEUAAkTisVH0DUeePSxDBSRSHXHz3FQPmuVNX7C0gY/vbf735O7vg8BMqr1grvwHtVtahq+jUlUR9LsT43jVb2NphFGxjek7xVW/1UOf94RVi4eOqobx2Si3lIwDpME8ORhShjhoH9PgYq/DfWVg4GytsDqUm7Dx7lnkeo7pbVQc+85KD87gIFWfdEy/rb6kwNpQ/awiA+sgUDOPvB+neaDdiKwCQSQJxVNza9E0jaHK2NgnzCtYXdujk7tHePRH2+5WGXq67N4SFrOY4F00xTJjU4rmS7ZhhWFNndrmosgxA+oGTbIfiVtduy/FRqcr932nDk0bcD5NJ232CsQJJwibBlBXsHzto3nh26PzWg7wKp2fqA3gAx6FZS1Zq6eAAHvu2EDfW+RgXhv3Ypf92gdfrgOfZmW2ec4FoSzcjKb40prwPpLHYBaWLzLW5DAacCDH6+LFkgYHzP+RmJyU5VbvGZFjaPzepOfN6Ehgda4137G1xOXz3V3XC17aeSNsbN2opUz3i+MaAHeDC0fnW8uogF3KdmfMclcUww7NkC6wFqobSM6TrFvVlxcuCqAwXO/3DsT2HnvzphdkG9vRlmFnSuTGmjxVkkVHjJKz7GdiR2DbvOJtlBtEfvLAPPcUJ/4xTYgRzumimyt3NLcJVdT/0Z6/yEtl61wI+g64OK4An7Qh8PYKAn7nPDioMH6MATa6o31tkPTTlK67SLh82/QJL165C4gCux28fDALEibkbJ8QuiVTuXHVanyZ/db8rp1Ui/vw+wJ+xVn6NBL4iwpkCanJ7Sm3N+9jf/xM1UTLt1/Z+TLdEqgfYdPwLyUXbwsGoxMyNzsBwgc3YccZ88it8l9fnHppjsmTuluta46eTFIVpQ1seXgM9xorLPQ1w1SPG3IPP48kTXAGRgWMvzDGsFdUq+MNSQnBf069D+14nOVlFY5whn2CxGFlLdZs7QbNfbPXSOTX5ITUcfx0FrfcC6P9KKg9jV9na6QofcdS8MymJMD4I2lHDv/L4tbDxtARR+3JXCGNoKiq5/H1gCJCoFvT7umg7KtwPHk+9mqdWoVtFDZ2UI45KBetg4VlE9fD7Namp/n4QG5eginKyVJdZNiohSovLJ035PZ8012Y5f/4MHx1FSANIH494s0au5IorY+JWa35JGD3S0f0n8HBscDRKFd0y71GhnH5NpZpWaTpqpNwjTDgtp0lnPqhLj7FWgUUQBj/nm1jTk3MbE3PGOlc4WM4DxfKX1mBGU7KD61TEODEI5RjRlNjhtUZS14MJXSN9wii+usFF3oQhJGT9/rO3bsl72rOugVR1WZEGfWV2opR2FPurX/58TP9pntkYaHEcyCj4O6c3ZgptczlHlnHB1hOC3zvNH1/mM2kE1aVY59hJ7KYFoLo3Yb3GhZkftQ4jxTe1MKhFQYzpGnFXlIxjvm2vFMkyrgoqJAs7MkHZOOZLCCHoiHuk3kd3lCVSWEHaPd5LK1NVp4xWyLJ23AJLpZ3J66oleX16WjpmVMcog7beVEHYqZp5mVxM/0Z/CTqxjL25UCu+KneLTnpLjwtp38QuMK+S8U4g+D2tYyaVybDrwxx7ARagTUSKXlewwL4q1NAVBkWRYilrwKEZMQ6Uye8yQbb4D/yjRNXIN4ZOl3YzmkoRz5rwQYeWyxSuDT5asusNpzB3ME/JjwPQikgJdOru0bF8l7xeqmR8Ntptm7awTqsEhEotnVVmRz34T5vdvLzsu5mh9xdcvpXkgeDNLdVLAIylfdOS0EuQedzqfjtve21XkP4gKKUqMwKpKpWAkxEY/RVXgiL/+XxZ+SE5ZxF42N+3+48n9l4C1P8A5Q1cGSP5GHYqK0Eykb7jtlGJFnXQao9dlAOQWe3ck3icr+tukUB/9fCzX9F3w1v9/67/xYL+7JVDDp6gbDuAAlSREt7QZ5lRQkxrTMFOX45XrwB0vSFVzNwamoCHT6LQytUklymxijuljy+0OynhW7i+Krnbb2qhpMjLKzpzlEIqYE4DThihj1btV3OrSZMweqDlQcMSbBHUBKaCS3IPOQ+F4U0mhSfzuL9AXpUSU62b9w1EJX5mN2MYC+1HTjH4Oy2PZYAWjFN6xO9tyQURcSj8gFk9uOBDvyb2qags1pEtRLKv4RZFaAAAht4GSnT5+UEjETQ9ukQ75Nw2yPY67iNpW/J2AuZG/tXfc3yqsvLkOHBqpeUbDZuVU7g4CH6IbCB3Fld1pd58qPUxghBYFz7Hkh3xDchZgbRRNHLFh7AJ2k/bTuNGz4No9oFIQi7R9EIfAJDwoQ8qhEPk/a4NnVr7fo/tpBcj/2+oskuJZjq2HMzfhQaJf9Y74GYCyal44WII/+dlxng64qOJcBCGSfWFZcGAAE4g/1toQhbcc02dWPwhYAbr1ccMBMEAqzNf/yirHaLZuNQBRtz5IMEaZYzQ0+f4Z1jLhFwT8t711Fx9oIbKHh+KTgOC661wlCUJkMe6i5aAwejl45XO9PKmnIKlCENoLR5oXxgxffGinvpUGzp29SclVksxp0DtxEz3WW7z8ni4mZErwq/ct6RhUsFPs9NIk1VG1j0nk5/wU7yK8Hyzh9qqs/ChMfzoTRMkAAFRDQf6q0XWOgRtJmco38XOy5O6lmqAIhiwsHLcNZBmT3ApT1smbecJLQnUWX/Ljj3NBoT0gBIHWyZIBVBOxskecqfqChmuyaytb+WJ+cYBBs9cMU4npSLt1ZFzalF7tcLeB5H6K46JcdYEi2YACbgBYnB8YTjG1AgW+ZKTddkEaYh+8rukzLfZuCMSxTQo2Ic2EXtA3+Qv/oGGV9kJw8yquOvGX/So4iwA/7OSBut2Vm40RSTjRyKYlWaLXPEGHjCbqDTG4HBrlVi+Wk6FaKKdXIKOXIGw8wxB3TpT8OdhjieVdyncif2eZryRQEZSczr3kS8r5NFndKzIrKdawT/5Mt7VSjUhEt4s7pdsskHAN98W+fWDwqZdGDlNQC1/BowAFna1Gu2yPGqH2CnP7f3B+AjgeW2O4DVxqZp/xlaoDn+W7kNN925rsljQs++Pk3x9p06uALAq5l38qf9bSljZVIACR7jFFNY4bnGxhmCbBLuCgftF7q2ncqAwUnD4Sp+/WEiAtGtoUowc2urbq8Av1uLvBzTnUn+WMZhLswbidFWfgGbf4ltYIV1PbmdrLZ4OnjPY3wBMduLrDoJl/bm4dAbjA3rUCJOqt7uwCpriPeihSaxcmYh3O9T/6uB2V95Sr3baPKEB5I+XXT6B6fkcEcjLDof4sBsL4U2nKXhnGrKJtmT1bz2cO6D/qWOYWKAAACQ923lZysgmvEBY/bN4OJsEZcfQnPeY55pUVNHJjnywTQqBZ0yYl1R3mgAbdVoWdt6DkeZeTN7a6M3ytZH7vcoy28juZVO0CbhxBoHOTq7EjYaj9VU0J+Ig0pGrmwhwpuEiqKlT8NhKzqSVkVh27YDk2sz73/oYG/S/V/bwQMnqs9ByNMm0Nw3NvpUpqIcrvI4cn/RGNE38SRRd9dynb9Apv0rKXVgmebEqqA4ABb82L0s3trb7ZNC+0i0aHVTJ/NmBca1U+E9HWah1cE+13lWiD9KyiZOKvPtnhoWrDazA0PdWgAO6yxhInIwjenvJdbwmbsOkrTPFABjp3XqeLpDGRblAKDnOn8YkIR3Y0ekwnqUw7np1PKe05Aa1rjjmhtgKBqMh7xLSPQuH8q/9+Z9ym/23OB0BfWqHXMIECYswFcVUa9u39TokkoWkddHZvNekdxWi6OMmx+nMb2t5EXa0NygtV+DDsu1R/uiafsIAAABpsaVXgfbOTWLVLEGnRa5945dUeAemSAGVkWUAO1oC2VaWQsPoOoMqIQgOufR+Bj+LvB5Ury769A9+f74mkzeWGjIKJc5S6BDpFZkuP1wcYQRlgfyhwq/akgYMg6ag57BUC/myE5K2GRcTzsj4FitJC49OzJz1kcxurG62H80RyLmY00KC7EdyQGw6Ta2ceqOzKgKOqYFasHXFuziF3hGMLT21O7S0fR/T3VEUO8oGl7PEdV/u0q8OvKc3XhPLdypvUFGlFdc0GMgTioRw6nCn8YICpbyYJw8dsVJr3jgEpP+xBXxJAPvd0gj3Az5IiPh4Ew+PdmVJVf24006oAAAABjYxgOmuf0WIguDfruo3fejIOc8Wb1SJVb6vgZRRLj4yVBGvYFcU1O0HqskxeuNvJ8uyBR1HZ4fKencnNPobwu8anrIrsklDNsw/gQj7b37xMQ8f8j1KYxQx8kVxnvKFUP04Y/6BXrvIPjGNT7ekiZ1etVEYP2ZimLlKq2QfuJnu/eUulZqvUAko3/zSBdgHxqugbed596WatvDd5HBSboZc88mzTrVbXf9V0oH0EcCvtSJT2/ka09RpgHaZY7yMh63+H2At7BoY4IPS9IYwd8rJ9xohyDSbJ3SmclLp38qJBKWle+Pf7iO1WZZyRwzO7MA18Q5sMJZVC8ZV2pRU+sp7/iROuVut3/EeD4R90N1QAABPIQntJkLKqRrnbT2PCg7pzYAlbUng/mUFQZRxbxsN5IfHSTla67Mxyx7zD5KWCNTazOdpt7dTTcYMLlde8+ZGWX/bYIRZi/OxdE8FRPYBUTL+iomKEFZpKy0268xw2nUWdHq+NlpsMQSmCm8QkwYPffog59Mg5l3y8E6EleTvcrKdjqHh5hYvarYiTf1ZZ7KhR4UDaj3NvdBi1tRl75PEX/hyXbcwTIDhR+u4mIAitncgf2t0IOvIeQdx29/zvY3rx3sHrWzL8eBWJ/gPC7IzwTYvtbPn0IVe5V6pRhCpVxrAAAAAAGKEV44CmPGeN5bQg3O9+zyS9fIVEVEjt+tgPIPBc9k78PsU0zl3xBRO0Zb1M2jX3uceP/W2Hkhx4PxXHZELaXzdui3AnTVviizK9Sfj0JppEGT6PCU/qgHZxgRd1x7/gvjLtvq3DZuZv1KL3mMSeR09VTcGhf+zDXbAr8SzaDMOvm6kOJq3DizkuTPjv9b1VWXPz9mnhFjWm2IMKm4jmfBzwixpQQXkAAAAAAAAAAAAAAAAAAAAAAAABQU0FJTgAAADhCSU0D7QAAAAAAEABIAAAAAQACAEgAAAABAAI4QklNBCgAAAAAAAwAAAACP/AAAAAAAAA4QklNBEMAAAAAAA5QYmVXARAABgBLAAAAAA==";

// ---- 00-runtime-and-core.js ----
// Markdown Learning Coach 5.8.0 — smarter context targeting + adaptive guidance + celebration
const { Plugin, Component, ItemView, Notice, Modal, MarkdownView, TFile, TFolder, MarkdownRenderer, PluginSettingTab, Setting, setIcon } = require('obsidian');

const { normalizeState, normalizeSettings, createSaveQueue, remapPath, createExerciseSection, locateExercise, validateLesson, splitFences, DemoBuffer } = (() => { const module = { exports: {} };
'use strict';

// Pure helpers: no Obsidian, DOM, network, or filesystem dependency.
const STAGES = new Set(['QUESTION', 'CONTEXT', 'DEMO_READY', 'DEMO_RUNNING', 'DEMO_REVIEW', 'EXERCISE', 'COMPLETE', 'FINISHED']);
const DEFAULT_SETTINGS = { demoSpeed: 'slow', autoResume: true, fixedPosition: false, librarySide: 'right' };
const copy = value => JSON.parse(JSON.stringify(value));
const record = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const pathValue = value => typeof value === 'string' && value.length > 0 && !value.startsWith('/') && !value.split('/').includes('..') ? value : null;

function normalizeState(saved, defaults, lessonIds) {
  const input = record(saved), state = copy(defaults);
  state.active = input.active === true;
  state.lessonIndex = Number.isInteger(input.lessonIndex) && input.lessonIndex >= 0 && input.lessonIndex < lessonIds.length ? input.lessonIndex : 0;
  state.stage = STAGES.has(input.stage) ? input.stage : 'QUESTION';
  if (state.lessonIndex !== input.lessonIndex) state.stage = 'QUESTION';
  if (state.stage === 'DEMO_RUNNING') state.stage = 'DEMO_READY';
  for (const key of ['answers', 'demoDone', 'assisted']) {
    state[key] = Object.fromEntries(Object.entries(record(input[key])).filter(([id, value]) => lessonIds.includes(id) &&
      (key === 'answers' ? typeof value === 'string' : key === 'demoDone' ? typeof value === 'boolean' : Array.isArray(value)))
      .map(([id, value]) => [id, Array.isArray(value) ? value.filter(x => typeof x === 'string') : value]));
  }
  state.completed = [...new Set(Array.isArray(input.completed) ? input.completed.filter(id => lessonIds.includes(id)) : [])];
  state.bindings = Object.fromEntries(Object.entries(record(input.bindings)).filter(([key, value]) => pathValue(key) && pathValue(value)));
  state.courseFolderPath = pathValue(input.courseFolderPath);
  // Legacy v5.7 candidate paths were inferred heuristically; never migrate them into a write target.
  state.candidateVerified = input.candidateVerified === true;
  state.createdCandidate = state.candidateVerified ? pathValue(input.createdCandidate) : null;
  state.candidateVerified = !!state.createdCandidate;
  const ex = record(input.exercise);
  if (ex.lessonId === lessonIds[state.lessonIndex] && pathValue(ex.notePath)) {
    state.exercise = { lessonId: ex.lessonId, notePath: ex.notePath, start: Number.isInteger(ex.start) && ex.start >= 0 ? ex.start : 0,
      anchor: typeof ex.anchor === 'string' && ex.anchor.length <= 2048 ? ex.anchor : null };
  }
  if (state.stage === 'EXERCISE' && !state.exercise) state.stage = 'CONTEXT';
  return state;
}

function normalizeSettings(value) {
  const v = record(value);
  return { demoSpeed: ['slow', 'normal', 'instant'].includes(v.demoSpeed) ? v.demoSpeed : 'slow',
    autoResume: typeof v.autoResume === 'boolean' ? v.autoResume : true,
    fixedPosition: typeof v.fixedPosition === 'boolean' ? v.fixedPosition : false,
    researchEnabled: typeof v.researchEnabled === 'boolean' ? v.researchEnabled : true,
    librarySide: v.librarySide === 'left' ? 'left' : 'right' };
}

// Every write owns an immutable snapshot and runs after the previous one.
function createSaveQueue(save) {
  let tail = Promise.resolve();
  return value => {
    const snapshot = copy(value);
    const pending = tail.catch(() => {}).then(() => save(snapshot));
    tail = pending;
    return pending;
  };
}

function remapPath(path, oldPath, newPath, folder = false) {
  if (typeof path !== 'string') return path;
  if (path === oldPath) return newPath;
  return folder && path.startsWith(`${oldPath}/`) ? newPath + path.slice(oldPath.length) : path;
}

function createExerciseSection(content, lesson) {
  let number = 1, anchor;
  do { anchor = `## تمرین ${number++} · ${lesson.title}\n\n`; } while (content.includes(anchor));
  const addition = (content.endsWith('\n\n') || !content ? '' : content.endsWith('\n') ? '\n' : '\n\n') + anchor;
  return { addition, anchor, start: content.length + addition.length };
}

function locateExercise(content, exercise) {
  if (!exercise?.anchor) return { valid: false, reason: 'legacy' };
  // Line endings can change when syncing notes between operating systems.
  const anchor = content.includes(exercise.anchor) ? exercise.anchor : exercise.anchor.replace(/\n/g, '\r\n');
  const at = content.indexOf(anchor);
  if (at < 0 || content.indexOf(anchor, at + 1) !== -1 || (at > 0 && content[at - 1] !== '\n')) return { valid: false, reason: 'anchor' };
  if (!stripComments(content).includes(anchor) || splitFences(content.slice(0, at)).openFence) return { valid: false, reason: 'formatting' };
  const start = at + anchor.length;
  // Later coach sections cannot count as the learner's answer.
  const tail = content.slice(start);
  const end = tail.search(/^## (?:نمونه · |تمرین \d+ · )/m);
  return { valid: true, start, text: end < 0 ? tail : tail.slice(0, end), end: end < 0 ? content.length : start + end };
}

function stripComments(text) {
  return text.replace(/<!--[\s\S]*?(?:-->|$)/g, '').replace(/%%[\s\S]*?(?:%%|$)/g, '');
}
function splitFences(text) {
  let fence = null, body = [], prose = [], blocks = [];
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    const open = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (!fence && open && !(open[1][0] === '`' && open[2].includes('`'))) {
      fence = open[1]; body = []; prose.push(''); continue;
    }
    if (fence) {
      const close = line.match(/^ {0,3}(`+|~+)[ \t]*$/);
      if (close && close[1][0] === fence[0] && close[1].length >= fence.length) {
        blocks.push(body.join('\n')); fence = null;
      } else body.push(line);
      prose.push('');
    } else prose.push(/^(?: {4}|\t)/.test(line) ? '' : line);
  }
  return { prose: prose.join('\n'), blocks, openFence: fence };
}
function withoutInlineCode(text) { return text.replace(/(`+)(?!`)([\s\S]*?[^`])\1(?!`)/g, ''); }
function unescapedMarkup(text) { return text.replace(/\\[!"#$%&'()*+,\-./:;<=>?@[\]\\^_`{|}~]/g, '\uFFFD'); }
function hasQuestion(text) {
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const callout = lines[i].match(/^ {0,3}>[ \t]*\[!question\][+-]?(?:[ \t]+(.*))?$/i);
    if (!callout) continue;
    let body = callout[1] || '';
    for (let j = i + 1; j < lines.length && /^ {0,3}>/.test(lines[j]); j++) body += '\n' + lines[j].replace(/^ {0,3}>[ \t]?/, '');
    if (/[?؟]/.test(body) && /[\p{L}\p{N}]/u.test(body)) return true;
  }
  return false;
}
function tableCells(line) {
  let clean = line.trim();
  if (!clean.includes('|')) return null;
  if (clean.startsWith('|')) clean = clean.slice(1);
  if (clean.endsWith('|') && !clean.endsWith('\\|')) clean = clean.slice(0, -1);
  return clean.split(/(?<!\\)\|/).map(cell => cell.trim());
}
function hasTable(text) {
  const lines = text.split('\n');
  for (let i = 1; i + 1 < lines.length; i++) {
    const head = tableCells(lines[i - 1]), sep = tableCells(lines[i]), row = tableCells(lines[i + 1]);
    if (head?.length >= 2 && sep?.length === head.length && row?.length === head.length &&
        head.every(Boolean) && sep.every(cell => /^:?-{2,}:?$/.test(cell)) &&
        row.every(Boolean) && !row.every(cell => /^:?-+:?$/.test(cell))) return true;
  }
  return false;
}
function hasFootnote(text) {
  const definitions = [...text.matchAll(/^ {0,3}\[\^([^\]\s]+)\]:[ \t]*\S.*$/gm)].map(match => match[1]);
  const prose = text.replace(/^ {0,3}\[\^[^\]\s]+\]:.*$/gm, '');
  return [...prose.matchAll(/\[\^([^\]\s]+)\](?!:)/g)].some(match => definitions.includes(match[1]));
}
function hasInternalLink(text) {
  return [...text.matchAll(/(^|[^!\[])\[\[([^\[\]\n]+)\]\]/gm)].some(match => match[2].split('|')[0].trim().length > 0);
}
function hasExternalLink(text) {
  return [...text.matchAll(/(^|[^!])\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/gm)].some(match => {
    if (!match[2].trim()) return false;
    try { const url = new URL(match[3]); return url.protocol === 'https:' && !!url.hostname; } catch { return false; }
  });
}
function validateLesson(id, input) {
  const raw = String(input || '').replace(/\r\n?/g, '\n');
  const parsed = splitFences(stripComments(raw));
  const text = unescapedMarkup(withoutInlineCode(parsed.prose));
  const h2 = () => /^ {0,3}##[ \t]+[^\s#].*$/m.test(text);
  const bullets = () => (text.match(/^ {0,3}[-*+][ \t]+(?!\[[^\]\n]\])\S.*$/gm) || []).length;
  const ordered = () => (text.match(/^ {0,3}[0-9]{1,9}[.)][ \t]+\S.*$/gm) || []).length;
  const tasks = () => (text.match(/^ {0,3}[-*+][ \t]+\[[ xX]\][ \t]+\S.*$/gm) || []).length;
  const ok = (complete, next) => ({ complete, next: complete ? 'ساختار تمرین درست است؛ ادامه را بزن.' : next });
  switch (id) {
    case 'intro': return ok(text.trim().length >= 12, 'یک جمله درباره هدف یادگیری‌ات بنویس.');
    case 'note': return ok(text.replace(/[#>*_`\-]/g, '').trim().length >= 8, 'یک موضوع واقعی برای یادگیری بنویس.');
    case 'headings': return ok(h2(), 'یک خط با ##، فاصله و عنوان بساز.');
    case 'emphasis': {
      const bold = /(^|[^*])\*\*[^*\s](?:[^*\n]*[^*\s])?\*\*(?!\*)|(^|[^\p{L}\p{N}_])__[^_\s](?:[^_\n]*[^_\s])?__(?![\p{L}\p{N}_])/mu;
      const rest = text.replace(/\*\*[^*\n]+\*\*|__[^_\n]+__/g, ' ');
      const italic = /(^|[^*])\*[^*\s](?:[^*\n]*[^*\s])?\*(?!\*)|(^|[^\p{L}\p{N}_])_[^_\s](?:[^_\n]*[^_\s])?_(?![\p{L}\p{N}_])/mu;
      return ok(bold.test(text) && italic.test(rest), 'یک عبارت Bold و یک عبارت جداگانه Italic بساز.');
    }
    case 'bullets': { const count = bullets(); return ok(count >= 3, `سه Bullet با متن لازم است؛ اکنون ${count} مورد داری.`); }
    case 'ordered': return ok(ordered() >= 3, 'سه مرحله با ارقام انگلیسی، نقطه یا پرانتز و فاصله بساز.');
    case 'self-explain': return ok(/^ {0,3}>[ \t]+(?!\[!).{12,}$/m.test(text), 'یک جمله از خودت پس از > و فاصله بنویس.');
    case 'question-callout': return ok(hasQuestion(text), 'داخل همان Question Callout، سؤال دارای متن و ؟ بنویس.');
    case 'spacing': { const count = tasks(); return ok(count >= 3, `سه Task با متن لازم است؛ اکنون ${count} مورد داری.`); }
    case 'table': return ok(hasTable(parsed.prose), 'سربرگ، جداکننده و یک ردیف داده با تعداد ستون یکسان بساز.');
    case 'links': return ok(hasInternalLink(text), 'یک لینک [[نام مفهوم]] با مقصد غیرخالی بساز.');
    case 'source-link': return ok(hasExternalLink(text), 'یک عنوان غیرخالی و آدرس معتبر با https بساز.');
    case 'footnote': return ok(hasFootnote(text), 'هم ارجاع داخل متن و هم تعریف غیرخالی با همان شناسه لازم است.');
    case 'code': return ok(/(^|[^`])(`+)(?!`)[^\n]+?\2(?!`)/m.test(unescapedMarkup(parsed.prose)) && parsed.blocks.some(block => block.trim()), 'یک Inline Code و یک بلوک بسته با محتوای غیرخالی بساز.');
    case 'final': {
      const checks = [[h2(), 'H2 با عنوان'], [hasQuestion(text), 'Question Callout با سؤال'], [tasks() >= 1, 'Task با متن'], [hasInternalLink(text), 'Internal Link با مقصد']];
      const missing = checks.filter(([passed]) => !passed).map(([, label]) => label);
      return ok(!missing.length, `هنوز لازم است: ${missing.join('، ')}.`);
    }
    default: return ok(false, 'این درس شناخته نشد.');
  }
}

// A small in-memory editor drives the typewriter. It never writes to the vault.
class DemoBuffer {
  constructor(onChange = () => {}) { this.value = ''; this.cursor = { line: 0, ch: 0 }; this.selection = null; this.onChange = onChange; this._endValue = ''; this._endPosition = { line: 0, ch: 0 }; }
  getValue() { return this.value; }
  getCursor() { return { ...this.cursor }; }
  posToOffset(pos) { const lines = this.value.split('\n'); return lines.slice(0, pos.line).reduce((sum, line) => sum + line.length + 1, 0) + pos.ch; }
  offsetToPos(offset) { const lines = this.value.slice(0, offset).split('\n'); return { line: lines.length - 1, ch: lines.at(-1).length }; }
  replaceRange(text, pos) {
    // The typewriter normally appends at the known document end. Avoid splitting
    // the entire accumulated demo twice for every character. All other edits
    // retain the original coordinate conversion, including unusual positions.
    const end = this._endPosition;
    if (typeof text === 'string' && this.value === this._endValue && end &&
        pos.line === end.line && pos.ch === end.ch) {
      this.value += text;
      const lines = text.split('\n');
      this.cursor = lines.length === 1
        ? { line: end.line, ch: end.ch + text.length }
        : { line: end.line + lines.length - 1, ch: lines.at(-1).length };
      this._endValue = this.value;
      this._endPosition = { ...this.cursor };
    } else {
      const at = this.posToOffset(pos);
      this.value = this.value.slice(0, at) + text + this.value.slice(at);
      this.cursor = this.offsetToPos(at + text.length);
      this._endValue = null;
      this._endPosition = null;
      if (typeof text === 'string' && at + text.length === this.value.length) {
        this._endValue = this.value;
        this._endPosition = { ...this.cursor };
      }
    }
    this.selection = null;
    this.onChange(this);
  }
  setCursor(pos) { this.cursor = { ...pos }; this.selection = null; this.onChange(this); }
  setSelection(start, end) { this.cursor = { ...end }; this.selection = [this.posToOffset(start), this.posToOffset(end)]; this.onChange(this); }
  getRange(start, end) { return this.value.slice(this.posToOffset(start), this.posToOffset(end)); }
}

module.exports = { DEFAULT_SETTINGS, normalizeState, normalizeSettings, createSaveQueue, remapPath, createExerciseSection,
  locateExercise, validateLesson, splitFences, DemoBuffer };

return module.exports; })();

const COURSE_FOLDER = 'آموزش Markdown';
const NOTES = {
  structure: `${COURSE_FOLDER}/آموزش 01 - ساختار متن.md`,
  retrieval: `${COURSE_FOLDER}/آموزش 02 - بازیابی فعال.md`,
  spacing: `${COURSE_FOLDER}/آموزش 03 - مرور فاصله‌دار.md`,
  links: `${COURSE_FOLDER}/آموزش 04 - اتصال مفاهیم.md`,
  final: `${COURSE_FOLDER}/سؤال‌های مرور من.md`,
};

const DEFAULT_STATE = {
  active: false,
  lessonIndex: 0,
  stage: 'QUESTION',
  answers: {},
  completed: [],
  demoDone: {},
  exercise: null,
  createdCandidate: null,
  candidateVerified: false,
  assisted: {},
  bindings: {},
  courseFolderPath: null,
};

// ---- 05-course-registry.js ----
// ============================================================================
// Course catalog — add new courses here. Only enabled entries are launchable.
// A new interactive course also needs a lesson builder and its own lesson rules.
// ============================================================================
const COURSE_HUB_VIEW_TYPE = 'learning-coach-course-library';
const COURSE_CATALOG = Object.freeze([
  {
    id: 'markdown', title: 'آموزش Markdown', subtitle: 'از اولین یادداشت تا ساختاردهی حرفه‌ای',
    description: '۱۵ گام تعاملی با نمایش زنده، تمرین داخل Editor و راهنمای مرحله‌به‌مرحله.',
    icon: 'file-text', status: 'available', group: 'آموزش‌های فعال', lessonBuilder: buildLessons,
    lengthLabel: '۱۵ گام',
  },
  {
    id: 'git-vscode', title: 'Git و GitHub در VS Code', subtitle: 'مأموریت آزمایشگاه ربات‌ها',
    description: 'با کلیک روی یک محیط تمرینی، تغییرت را ثبت کن، شاخه بساز و پیشنهادت را برای تیم بفرست.',
    icon: 'git-pull-request', status: 'available', group: 'آموزش‌های فعال', lessonBuilder: buildGitLessons,
    renderPractice: renderGitPractice,
    lengthLabel: '۶ مأموریت', coachLabel: 'کارگاه Git در VS Code',
    finishTitle: 'پیشنهادت به نسخهٔ تیم رسید',
    finishText: 'برای تمرین مستقل، در مخزن تمرینی اسم دیگری پیشنهاد بده. تغییر را روی یک شاخه ثبت کن و از هم‌تیمی‌ات بخواه آن را بازبینی کند.',
  },
  {
    id: 'git-terminal', title: 'Git و GitHub با ترمینال', subtitle: 'کارگاه برنامه‌ریزی باشگاه',
    description: 'دستور بزن، خروجی Git را بخوان و از اولین Commit تا Pull Request و رفع تعارض تمرین کن.',
    icon: 'terminal', status: 'available', group: 'کارگاه ترمینال', lessonBuilder: buildGitTerminalLessons,
    renderPractice: renderGitTerminalPractice, lengthLabel: '۹ مأموریت', coachLabel: 'کارگاه Git با ترمینال',
    finishTitle: 'از اولین Commit تا کار تیمی پیش رفتی',
    finishText: 'برای تمرین مستقل، در مخزن آزمایشگاهی یک پیشنهاد تازه ثبت کن و با status، log و diff به هم‌تیمی‌ات نشان بده کجا قرار دارد.',
  },
  {
    id: 'obsidian-basics', title: 'شروع کار با Obsidian', subtitle: 'Vault، پوشه‌ها و مدیریت یادداشت',
    description: 'فضای آماده برای دوره بعدی؛ هنوز محتوای اجرایی آن منتشر نشده است.',
    icon: 'folder-open', status: 'planned', group: 'در راه', lengthLabel: 'به‌زودی',
  },
  {
    id: 'knowledge-links', title: 'لینک‌ها و نمای گراف', subtitle: 'ارتباط‌دادن ایده‌ها و دیدن شبکه دانش',
    description: 'فضای آماده برای آموزش پیوندهای داخلی و Graph View.',
    icon: 'network', status: 'planned', group: 'در راه', lengthLabel: 'به‌زودی',
  },
  {
    id: 'canvas-lab', title: 'کارگاه Canvas', subtitle: 'چیدمان بصری سؤال‌ها و مفهوم‌ها',
    description: 'فضای آماده برای یک دوره تعاملی Canvas.',
    icon: 'layout-dashboard', status: 'planned', group: 'در راه', lengthLabel: 'به‌زودی',
  },
]);
function getCourseDefinition(id) { return COURSE_CATALOG.find(course => course.id === id) || null; }
function isCourseAvailable(id) {
  const course = getCourseDefinition(id);
  return !!course && course.status === 'available' && typeof course.lessonBuilder === 'function';
}

// ---- 08-auto-updater-core.js ----
// Pure helpers for the signed, idle-safe updater. Kept separate for unit tests.
const AutoUpdaterCore = (() => {
  const ALLOWED_FILES = Object.freeze([
    'main.js',
    'manifest.json',
    'styles.css',
    'telemetry-v4-worker.js',
  ]);

  function parseVersion(value) {
    const match = String(value ?? '').trim().match(/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/);
    if (!match) return null;
    return {
      major: Number(match[1]),
      minor: Number(match[2]),
      patch: Number(match[3]),
      prerelease: match[4] ?? null,
    };
  }

  function comparePrerelease(left, right) {
    if (left === right) return 0;
    if (left == null) return 1;
    if (right == null) return -1;
    const a = left.split('.');
    const b = right.split('.');
    const length = Math.max(a.length, b.length);
    for (let index = 0; index < length; index += 1) {
      if (a[index] == null) return -1;
      if (b[index] == null) return 1;
      if (a[index] === b[index]) continue;
      const an = /^\d+$/.test(a[index]);
      const bn = /^\d+$/.test(b[index]);
      if (an && bn) return Number(a[index]) < Number(b[index]) ? -1 : 1;
      if (an !== bn) return an ? -1 : 1;
      return a[index] < b[index] ? -1 : 1;
    }
    return 0;
  }

  function compareVersions(left, right) {
    const a = parseVersion(left);
    const b = parseVersion(right);
    if (!a || !b) throw new Error('Invalid semantic version.');
    for (const key of ['major', 'minor', 'patch']) {
      if (a[key] !== b[key]) return a[key] < b[key] ? -1 : 1;
    }
    return comparePrerelease(a.prerelease, b.prerelease);
  }

  function rolloutBucket(identity, salt) {
    const input = `${String(identity ?? '')}:${String(salt ?? '')}`;
    // FNV-1a 32-bit: deterministic cohort assignment without sending an ID to the server.
    let hash = 0x811c9dc5;
    for (let index = 0; index < input.length; index += 1) {
      hash ^= input.charCodeAt(index);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash % 100;
  }

  function isRolloutEligible(identity, salt, percentage) {
    const amount = Number(percentage);
    if (!Number.isFinite(amount) || amount < 0 || amount > 100) return false;
    if (amount >= 100) return true;
    if (amount <= 0) return false;
    if (!String(identity ?? '').trim()) return false;
    return rolloutBucket(identity, salt) < amount;
  }

  function isSafeReleasePath(value) {
    return ALLOWED_FILES.includes(String(value ?? ''));
  }

  function validateReleasePayload(payload, options = {}) {
    const pluginId = String(options.pluginId ?? '');
    const channel = String(options.channel ?? 'stable');
    const baseUrl = String(options.baseUrl ?? 'https://updates.biotron.ir');
    const currentMinAppVersion = String(options.currentMinAppVersion ?? '');
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return { ok: false, reason: 'payload_invalid' };
    if (payload.plugin_id !== pluginId) return { ok: false, reason: 'plugin_id_mismatch' };
    if (payload.channel !== channel) return { ok: false, reason: 'channel_mismatch' };
    if (!parseVersion(payload.version)) return { ok: false, reason: 'version_invalid' };
    if (!/^[A-Za-z0-9._-]{1,100}$/.test(String(payload.release_id ?? ''))) return { ok: false, reason: 'release_id_invalid' };
    if (typeof payload.rollback !== 'boolean') return { ok: false, reason: 'rollback_flag_invalid' };
    if (!payload.min_app_version || !parseVersion(payload.min_app_version)) return { ok: false, reason: 'min_app_version_invalid' };
    // The updater deliberately fails closed if a release raises the Obsidian minimum.
    // A future updater can relax this after reliable app-version detection is added.
    if (currentMinAppVersion && payload.min_app_version !== currentMinAppVersion) return { ok: false, reason: 'min_app_version_changed' };

    const rollout = payload.rollout;
    if (!rollout || typeof rollout !== 'object' || !Number.isFinite(Number(rollout.percentage)) || Number(rollout.percentage) < 0 || Number(rollout.percentage) > 100) {
      return { ok: false, reason: 'rollout_invalid' };
    }
    if (typeof rollout.salt !== 'string' || rollout.salt.length < 4 || rollout.salt.length > 128) return { ok: false, reason: 'rollout_salt_invalid' };

    if (!Array.isArray(payload.files) || payload.files.length !== ALLOWED_FILES.length) return { ok: false, reason: 'file_list_invalid' };
    const seen = new Set();
    let origin;
    try { origin = new URL(baseUrl).origin; } catch (_error) { return { ok: false, reason: 'base_url_invalid' }; }
    for (const file of payload.files) {
      if (!file || typeof file !== 'object' || !isSafeReleasePath(file.path) || seen.has(file.path)) return { ok: false, reason: 'file_path_invalid' };
      seen.add(file.path);
      if (!Number.isInteger(file.size) || file.size < 1 || file.size > 5 * 1024 * 1024) return { ok: false, reason: 'file_size_invalid' };
      if (!/^[a-f0-9]{64}$/.test(String(file.sha256 ?? ''))) return { ok: false, reason: 'file_hash_invalid' };
      try {
        const url = new URL(String(file.url ?? ''), baseUrl);
        if (url.protocol !== 'https:' || url.origin !== origin || url.pathname !== `/releases/${payload.version}/${file.path}` || url.search || url.hash) {
          return { ok: false, reason: 'file_url_invalid' };
        }
      } catch (_error) { return { ok: false, reason: 'file_url_invalid' }; }
    }
    if (ALLOWED_FILES.some(file => !seen.has(file))) return { ok: false, reason: 'file_list_incomplete' };
    return { ok: true, reason: null };
  }

  function isIdleEligible(input = {}) {
    const now = Number(input.now ?? Date.now());
    const lastActivityAt = Number(input.lastActivityAt ?? 0);
    const windowBlurAt = Number(input.windowBlurAt ?? 0);
    if (input.windowFocused !== false) return false;
    if (!windowBlurAt || !lastActivityAt) return false;
    const minIdleMs = Number(input.minIdleMs ?? 10 * 60 * 1000);
    const minBlurMs = Number(input.minBlurMs ?? 2 * 60 * 1000);
    return now - lastActivityAt >= minIdleMs && now - windowBlurAt >= minBlurMs;
  }

  function evaluateSafety(input = {}) {
    const blockers = [];
    if (input.tutorialActive) blockers.push('learning_active');
    if (input.controllerBusy) blockers.push('controller_busy');
    if (input.telemetrySafe !== true) blockers.push('telemetry_not_drained');
    if (input.saveQueueSafe === false) blockers.push('plugin_state_not_saved');
    return { safe: blockers.length === 0, blockers };
  }

  return {
    ALLOWED_FILES,
    parseVersion,
    compareVersions,
    rolloutBucket,
    isRolloutEligible,
    isSafeReleasePath,
    validateReleasePayload,
    isIdleEligible,
    evaluateSafety,
  };
})();

if (typeof module !== 'undefined') module.exports = AutoUpdaterCore;

// ---- 09-auto-updater.js ----
// Signed, idle-safe self updater for the integrated Learning Coach + Telemetry plugin.
// No UI, no status-bar indicator, and no learner interaction are added.
const PluginAutoUpdater = (() => {
  const { FileSystemAdapter } = require('obsidian');
  const fs = require('fs');
  const fsp = fs.promises;
  const path = require('path');
  const https = require('https');
  const crypto = require('crypto');
  const vm = require('vm');

  const UPDATE_BASE_URL = 'https://updates.biotron.ir';
  const DEFAULT_UPDATE_CHANNEL = 'stable';
  const UPDATE_PUBLIC_KEY_PEM = "-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEAN2FC7tTv6sTtNrtniefQ2rL+v3zFr3CgwB95cRDxFP4=\n-----END PUBLIC KEY-----";
  const UPDATE_LEGACY_PUBLIC_KEY_PEM = "-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEAN2FC7tTv6sTtNrtniefQ2rL+v3zFr3CgwB95cRDxFP4=\n-----END PUBLIC KEY-----";
  const CHECK_INTERVAL_MS = 12 * 60 * 60 * 1000;
  const IDLE_POLL_INTERVAL_MS = 60 * 1000;
  const MIN_IDLE_MS = 10 * 60 * 1000;
  const MIN_WINDOW_BLUR_MS = 2 * 60 * 1000;
  const REQUEST_TIMEOUT_MS = 45 * 1000;
  const MAX_MANIFEST_BYTES = 64 * 1024;
  const MAX_FILE_BYTES = 5 * 1024 * 1024;
  const JOURNAL_NAME = '.pkm-update-journal.json';
  const STAGING_DIR_NAME = '.pkm-update-staging';
  const BACKUP_DIR_NAME = '.pkm-update-backups';
  const MAX_BACKUPS = 2;

  function getPluginDirectory(host) {
    const adapter = host?.app?.vault?.adapter;
    if (!(adapter instanceof FileSystemAdapter) || typeof adapter.getBasePath !== 'function') {
      throw new Error('desktop_filesystem_unavailable');
    }
    const base = adapter.getBasePath();
    const configDir = String(host.app.vault.configDir || '.obsidian');
    const pluginId = String(host.manifest?.id || '');
    if (!/^[A-Za-z0-9._-]+$/.test(pluginId)) throw new Error('plugin_id_invalid');
    return path.resolve(base, configDir, 'plugins', pluginId);
  }

  async function exists(filePath) {
    try { await fsp.access(filePath); return true; } catch (_error) { return false; }
  }

  async function atomicWriteJson(filePath, value) {
    const temporary = `${filePath}.tmp`;
    await fsp.writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
    const handle = await fsp.open(temporary, 'r+');
    try { await handle.sync(); } finally { await handle.close(); }
    await fsp.rename(temporary, filePath);
  }

  async function readJson(filePath) {
    return JSON.parse(await fsp.readFile(filePath, 'utf8'));
  }

  async function hashFile(filePath) {
    return await new Promise((resolve, reject) => {
      const hash = crypto.createHash('sha256');
      const stream = fs.createReadStream(filePath);
      stream.on('data', chunk => hash.update(chunk));
      stream.on('error', reject);
      stream.on('end', () => resolve(hash.digest('hex')));
    });
  }

  function verifyEnvelope(envelope) {
    if (!envelope || envelope.format !== 'pkm-plugin-update-manifest-v1' || envelope.signature_alg !== 'Ed25519') {
      throw new Error('manifest_envelope_invalid');
    }
    if (typeof envelope.payload_b64 !== 'string' || typeof envelope.signature_b64 !== 'string') {
      throw new Error('manifest_signature_missing');
    }
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(envelope.payload_b64) || !/^[A-Za-z0-9+/]+={0,2}$/.test(envelope.signature_b64)) {
      throw new Error('manifest_base64_invalid');
    }
    const payloadBytes = Buffer.from(envelope.payload_b64, 'base64');
    const signature = Buffer.from(envelope.signature_b64, 'base64');
    if (!payloadBytes.length || payloadBytes.length > MAX_MANIFEST_BYTES || signature.length !== 64) {
      throw new Error('manifest_size_invalid');
    }
    const trustedKeys = [UPDATE_PUBLIC_KEY_PEM, UPDATE_LEGACY_PUBLIC_KEY_PEM].filter(value => typeof value === 'string' && value.includes('BEGIN PUBLIC KEY'));
    const verified = trustedKeys.some(publicKey => crypto.verify(null, payloadBytes, publicKey, signature));
    if (!verified) throw new Error('manifest_signature_invalid');
    let payload;
    try { payload = JSON.parse(payloadBytes.toString('utf8')); }
    catch (_error) { throw new Error('manifest_payload_invalid'); }
    return payload;
  }

  function requestBuffer(urlValue, maxBytes, headers = {}) {
    return new Promise((resolve, reject) => {
      let url;
      try { url = new URL(urlValue); } catch (_error) { reject(new Error('url_invalid')); return; }
      if (url.protocol !== 'https:' || url.hostname !== 'updates.biotron.ir' || url.port) {
        reject(new Error('update_host_not_allowed'));
        return;
      }
      const request = https.get(url, {
        headers: {
          Accept: 'application/json, application/octet-stream',
          'User-Agent': 'Markdown-Learning-Coach-Updater/1',
          ...headers,
        },
      }, response => {
        if (response.statusCode !== 200) {
          response.resume();
          reject(new Error(`http_status_${response.statusCode || 0}`));
          return;
        }
        const contentLength = Number(response.headers['content-length'] || 0);
        if (contentLength > maxBytes) {
          response.destroy(new Error('response_too_large'));
          reject(new Error('response_too_large'));
          return;
        }
        const chunks = [];
        let total = 0;
        response.on('data', chunk => {
          total += chunk.length;
          if (total > maxBytes) {
            response.destroy(new Error('response_too_large'));
            return;
          }
          chunks.push(chunk);
        });
        response.on('error', reject);
        response.on('end', () => resolve(Buffer.concat(chunks, total)));
      });
      request.setTimeout(REQUEST_TIMEOUT_MS, () => request.destroy(new Error('request_timeout')));
      request.on('error', reject);
    });
  }

  async function downloadResumable(urlValue, partPath, expectedSize) {
    const parsed = new URL(urlValue);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'updates.biotron.ir' || parsed.port) throw new Error('download_host_not_allowed');
    let offset = 0;
    if (await exists(partPath)) {
      const stat = await fsp.stat(partPath);
      offset = stat.size;
      if (offset > expectedSize) {
        await fsp.unlink(partPath);
        offset = 0;
      }
      if (offset === expectedSize) return;
    }

    await new Promise((resolve, reject) => {
      const headers = { Accept: 'application/octet-stream', 'User-Agent': 'Markdown-Learning-Coach-Updater/1' };
      if (offset > 0) headers.Range = `bytes=${offset}-`;
      const request = https.get(parsed, { headers }, response => {
        let writeOffset = offset;
        let flags = offset > 0 ? 'a' : 'w';
        if (offset > 0 && response.statusCode === 206) {
          const range = String(response.headers['content-range'] || '').match(/^bytes (\d+)-(\d+)\/(\d+)$/);
          if (!range || Number(range[1]) !== offset || Number(range[3]) !== expectedSize) {
            response.resume();
            reject(new Error('range_response_invalid'));
            return;
          }
        } else if (response.statusCode === 200) {
          writeOffset = 0;
          flags = 'w';
        } else if (response.statusCode === 416 && offset === expectedSize) {
          response.resume();
          resolve();
          return;
        } else {
          const status = response.statusCode || 0;
          response.resume();
          reject(new Error(`download_http_status_${status}`));
          return;
        }

        const stream = fs.createWriteStream(partPath, { flags, mode: 0o600 });
        let received = 0;
        let settled = false;
        const fail = error => {
          if (settled) return;
          settled = true;
          stream.destroy();
          reject(error);
        };
        response.on('data', chunk => {
          received += chunk.length;
          if (writeOffset + received > expectedSize || writeOffset + received > MAX_FILE_BYTES) {
            response.destroy(new Error('download_size_limit_exceeded'));
            fail(new Error('download_size_limit_exceeded'));
          }
        });
        response.on('error', fail);
        stream.on('error', fail);
        stream.on('finish', () => {
          if (settled) return;
          settled = true;
          stream.close(error => error ? reject(error) : resolve());
        });
        response.pipe(stream);
      });
      request.setTimeout(REQUEST_TIMEOUT_MS, () => request.destroy(new Error('download_timeout')));
      request.on('error', reject);
    });

    const stat = await fsp.stat(partPath);
    if (stat.size !== expectedSize) throw new Error('download_incomplete');
  }

  async function verifyFileSyntax(filePath, fileName) {
    if (fileName !== 'main.js' && fileName !== 'telemetry-v4-worker.js') return;
    const source = await fsp.readFile(filePath, 'utf8');
    new vm.Script(source, { filename: fileName });
  }

  async function restoreFromBackup(pluginDir, journal) {
    const backupDir = path.resolve(pluginDir, String(journal.backup_dir || ''));
    const allowedRoot = path.resolve(pluginDir, BACKUP_DIR_NAME);
    if (!backupDir.startsWith(`${allowedRoot}${path.sep}`)) throw new Error('rollback_path_invalid');
    for (const fileName of AutoUpdaterCore.ALLOWED_FILES) {
      const backupFile = path.join(backupDir, fileName);
      if (!(await exists(backupFile))) throw new Error(`rollback_backup_missing_${fileName}`);
      const target = path.join(pluginDir, fileName);
      const temporary = `${target}.rollback.tmp`;
      await fsp.copyFile(backupFile, temporary);
      await fsp.rename(temporary, target);
    }
  }

  async function pruneBackups(pluginDir) {
    const backupRoot = path.join(pluginDir, BACKUP_DIR_NAME);
    if (!(await exists(backupRoot))) return;
    const entries = await fsp.readdir(backupRoot, { withFileTypes: true });
    const directories = [];
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const fullPath = path.join(backupRoot, entry.name);
      const stat = await fsp.stat(fullPath);
      directories.push({ fullPath, mtimeMs: stat.mtimeMs });
    }
    directories.sort((a, b) => b.mtimeMs - a.mtimeMs);
    for (const entry of directories.slice(MAX_BACKUPS)) await fsp.rm(entry.fullPath, { recursive: true, force: true });
  }

  async function cleanupStage(pluginDir, releaseId) {
    if (!/^[A-Za-z0-9._-]{1,100}$/.test(String(releaseId || ''))) return;
    const stageRoot = path.join(pluginDir, STAGING_DIR_NAME);
    const stageDir = path.resolve(stageRoot, releaseId);
    if (stageDir.startsWith(`${path.resolve(stageRoot)}${path.sep}`)) {
      await fsp.rm(stageDir, { recursive: true, force: true });
    }
  }

  async function recoverInterruptedInstall(host) {
    let pluginDir;
    try { pluginDir = getPluginDirectory(host); }
    catch (_error) { return { recovered: false, reason: 'filesystem_unavailable' }; }
    const journalPath = path.join(pluginDir, JOURNAL_NAME);
    if (!(await exists(journalPath))) return { recovered: false, reason: 'no_journal' };
    const journal = await readJson(journalPath);
    if (!journal || journal.schema !== 1 || !['prepared', 'applying', 'installed'].includes(journal.phase)) {
      throw new Error('update_journal_invalid');
    }
    const manifestPath = path.join(pluginDir, 'manifest.json');
    let diskVersion = null;
    try { diskVersion = (await readJson(manifestPath)).version ?? null; } catch (_error) { diskVersion = null; }
    let installedHashesMatch = journal.phase === 'installed' && diskVersion === journal.to_version && host.manifest?.version === journal.to_version;
    if (installedHashesMatch) {
      for (const fileName of AutoUpdaterCore.ALLOWED_FILES) {
        const expected = journal.file_hashes?.[fileName];
        if (!/^[a-f0-9]{64}$/.test(String(expected || '')) || !(await exists(path.join(pluginDir, fileName))) || await hashFile(path.join(pluginDir, fileName)) !== expected) {
          installedHashesMatch = false;
          break;
        }
      }
    }
    if (installedHashesMatch) {
      await fsp.unlink(journalPath);
      await cleanupStage(pluginDir, journal.release_id);
      await pruneBackups(pluginDir);
      return { recovered: true, reason: 'committed', version: diskVersion };
    }
    await restoreFromBackup(pluginDir, journal);
    await fsp.unlink(journalPath).catch(() => {});
    await cleanupStage(pluginDir, journal.release_id);
    return { recovered: true, reason: 'rolled_back', version: journal.from_version };
  }

  class AutoUpdater {
    constructor(host) {
      this.host = host;
      this.stopped = false;
      this.busy = false;
      this.checkInFlight = false;
      this.checkPromise = null;
      this.manualCheckRequested = false;
      this.processPromise = null;
      this.pendingRelease = null;
      this.lastActivityAt = Date.now();
      this.windowBlurAt = this.windowIsFocused() ? null : Date.now();
      this.failureCount = 0;
      this.checkFailureCount = 0;
      this.nextAttemptAt = 0;
      this.initialTimer = null;
      this.checkTimer = null;
      this.checkRetryTimer = null;
      this.idleTimer = null;
      this.onlineHandler = null;
      this.activityHandler = null;
      this.blurHandler = null;
      this.focusHandler = null;
      this.pluginDir = null;
      this.channel = DEFAULT_UPDATE_CHANNEL;
    }

    async onload() {
      if (this.stopped) return;
      try { this.pluginDir = getPluginDirectory(this.host); }
      catch (error) {
        console.warn('[Learning Coach Updater] Disabled on this platform:', error.message);
        return;
      }
      await fsp.mkdir(this.pluginDir, { recursive: true });
      this.host.data.updater = this.host.data.updater && typeof this.host.data.updater === 'object'
        ? this.host.data.updater : { schema: 1 };
      this.channel = ['stable', 'pilot'].includes(this.host.data.updater.channel)
        ? this.host.data.updater.channel : DEFAULT_UPDATE_CHANNEL;
      this.host.data.updater.channel = this.channel;
      await this.host.saveQueued(this.host.data);
      this.attachActivityTracking();
      const initialDelay = 60 * 1000 + Math.floor(Math.random() * 120 * 1000);
      this.initialTimer = window.setTimeout(() => void this.checkForUpdates(), initialDelay);
      this.checkTimer = window.setInterval(() => void this.checkForUpdates(), CHECK_INTERVAL_MS);
      this.idleTimer = window.setInterval(() => void this.processPendingUpdate(), IDLE_POLL_INTERVAL_MS);
      this.onlineHandler = () => {
        if (!this.stopped) {
          this.nextAttemptAt = 0;
          void this.checkForUpdates();
          void this.processPendingUpdate();
        }
      };
      window.addEventListener('online', this.onlineHandler);
    }

    onunload() {
      this.stopped = true;
      for (const timer of [this.initialTimer, this.checkTimer, this.checkRetryTimer, this.idleTimer]) {
        if (timer) window.clearTimeout(timer);
        if (timer) window.clearInterval(timer);
      }
      this.initialTimer = this.checkTimer = this.checkRetryTimer = this.idleTimer = null;
      if (this.onlineHandler) window.removeEventListener('online', this.onlineHandler);
      if (this.activityHandler) {
        for (const eventName of ['keydown', 'pointerdown', 'mousedown', 'wheel', 'touchstart', 'input', 'change', 'scroll']) {
          window.removeEventListener(eventName, this.activityHandler, true);
        }
      }
      if (this.blurHandler) window.removeEventListener('blur', this.blurHandler);
      if (this.focusHandler) window.removeEventListener('focus', this.focusHandler);
      this.onlineHandler = this.activityHandler = this.blurHandler = this.focusHandler = null;
    }

    attachActivityTracking() {
      this.activityHandler = () => this.markActivity();
      for (const eventName of ['keydown', 'pointerdown', 'mousedown', 'wheel', 'touchstart', 'input', 'change', 'scroll']) {
        window.addEventListener(eventName, this.activityHandler, { capture: true, passive: true });
      }
      this.blurHandler = () => { this.windowBlurAt = Date.now(); };
      this.focusHandler = () => { this.windowBlurAt = null; this.markActivity(); };
      window.addEventListener('blur', this.blurHandler);
      window.addEventListener('focus', this.focusHandler);
      for (const eventName of ['file-open', 'active-leaf-change', 'layout-change']) {
        try {
          this.host.registerEvent(this.host.app.workspace.on(eventName, () => this.markActivity()));
        } catch (_error) { /* Event availability differs across Obsidian versions. */ }
      }
    }

    markActivity() {
      this.lastActivityAt = Date.now();
      if (this.windowIsFocused()) this.windowBlurAt = null;
    }

    windowIsFocused() {
      try {
        if (typeof window.hasFocus === 'function') return window.hasFocus();
        return document.hasFocus();
      } catch (_error) { return true; }
    }

    isIdleNow() {
      const focused = this.windowIsFocused();
      if (focused) {
        this.windowBlurAt = null;
        return false;
      }
      if (this.windowBlurAt == null) this.windowBlurAt = Date.now();
      return AutoUpdaterCore.isIdleEligible({
        now: Date.now(),
        lastActivityAt: this.lastActivityAt,
        windowBlurAt: this.windowBlurAt,
        windowFocused: false,
        minIdleMs: MIN_IDLE_MS,
        minBlurMs: MIN_WINDOW_BLUR_MS,
      });
    }

    isLearningActive() {
      const state = this.host.data?.tutorial ?? {};
      const active = Boolean(state.active && state.stage !== 'FINISHED');
      const controllerState = this.host.controller?.state;
      const controllerActive = Boolean(controllerState?.active && controllerState.stage !== 'FINISHED');
      return active || controllerActive || Boolean(this.host.controller?.isBusy);
    }

    async persistState(patch) {
      const current = this.host.data.updater && typeof this.host.data.updater === 'object' ? this.host.data.updater : { schema: 1 };
      this.host.data.updater = { ...current, ...patch, schema: 1, updated_at_utc: new Date().toISOString() };
      await this.host.saveQueued(this.host.data);
      const report = this.host.telemetry?.reportPluginStatus?.();
      if (report && typeof report.catch === 'function') {
        void report.catch(error => console.debug('[Learning Coach Updater] Status report deferred:', error?.message || error));
      }
    }

    async fetchSignedManifest() {
      const url = `${UPDATE_BASE_URL}/v1/channels/${this.channel}.json`;
      const bytes = await requestBuffer(url, MAX_MANIFEST_BYTES, { Accept: 'application/json' });
      let envelope;
      try { envelope = JSON.parse(bytes.toString('utf8')); }
      catch (_error) { throw new Error('manifest_json_invalid'); }
      const payload = verifyEnvelope(envelope);
      const validation = AutoUpdaterCore.validateReleasePayload(payload, {
        pluginId: this.host.manifest.id,
        channel: this.channel,
        baseUrl: UPDATE_BASE_URL,
        currentMinAppVersion: this.host.manifest.minAppVersion,
      });
      if (!validation.ok) throw new Error(validation.reason);
      return payload;
    }

    async checkForUpdates({ manual = false } = {}) {
      if (this.stopped || !this.pluginDir) return { status: 'unavailable' };
      if (this.busy) {
        if (manual && this.pendingRelease) return await this.processPendingUpdate({ manual: true });
        return { status: 'busy' };
      }
      if (this.checkPromise) {
        // A user click upgrades an already-running scheduled check to the manual
        // path. Both callers await the same manifest request and installation.
        if (manual) this.manualCheckRequested = true;
        return await this.checkPromise;
      }

      this.manualCheckRequested = Boolean(manual);
      this.checkInFlight = true;
      const checkTask = this.performUpdateCheck();
      this.checkPromise = checkTask;
      try {
        return await checkTask;
      } finally {
        if (this.checkPromise === checkTask) this.checkPromise = null;
        this.checkInFlight = false;
        this.manualCheckRequested = false;
      }
    }

    async performUpdateCheck() {
      try {
        await this.persistState({ channel: this.channel, update_status: 'checking', last_error_code: null });
        const payload = await this.fetchSignedManifest();
        this.checkFailureCount = 0;
        if (this.checkRetryTimer) window.clearTimeout(this.checkRetryTimer);
        this.checkRetryTimer = null;
        const currentVersion = String(this.host.manifest.version || '0.0.0');
        const comparison = AutoUpdaterCore.compareVersions(payload.version, currentVersion);
        const shouldApply = payload.rollback ? comparison < 0 : comparison > 0;
        const identity = this.host.telemetry?.settings?.deviceId || this.host.telemetry?.settings?.participantId || '';
        const eligible = AutoUpdaterCore.isRolloutEligible(identity, payload.rollout.salt, payload.rollout.percentage);
        await this.persistState({ channel: this.channel, last_check_utc: new Date().toISOString(), last_error_code: null });
        if (!shouldApply || !eligible) {
          this.pendingRelease = null;
          const status = eligible ? 'up_to_date' : 'outside_rollout';
          await this.persistState({ pending_version: null, update_status: status });
          return { status };
        }

        this.pendingRelease = payload;
        await this.persistState({ pending_version: payload.version, update_status: 'available' });
        if (this.manualCheckRequested) {
          return await this.processPendingUpdate({ manual: true });
        }
        void this.processPendingUpdate();
        return { status: 'available', version: payload.version };
      } catch (error) {
        const code = String(error?.message || 'update_check_failed').slice(0, 80);
        this.checkFailureCount += 1;
        const backoff = Math.min(6 * 60 * 60 * 1000, 5 * 60 * 1000 * (2 ** Math.min(this.checkFailureCount - 1, 6)));
        console.warn('[Learning Coach Updater] Update check deferred:', code);
        await this.persistState({ last_check_utc: new Date().toISOString(), last_error_code: code, update_status: 'deferred' }).catch(() => {});
        if (!this.stopped && !this.checkRetryTimer) {
          this.checkRetryTimer = window.setTimeout(() => {
            this.checkRetryTimer = null;
            void this.checkForUpdates();
          }, backoff);
        }
        return { status: 'deferred', error: code };
      }
    }

    async telemetrySafetySnapshot({ allowPendingUploads = false } = {}) {
      const telemetry = this.host.telemetry;
      if (!telemetry) return { safe: true, blockers: [] };
      if (typeof telemetry.getUpdateSafetySnapshot !== 'function') return { safe: false, blockers: ['telemetry_guard_unavailable'] };
      return await telemetry.getUpdateSafetySnapshot({ flushLocalQueue: true, allowPendingUploads });
    }

    async processPendingUpdate({ manual = false } = {}) {
      if (this.stopped || !this.pendingRelease) return { status: 'busy' };
      if (this.busy) {
        if (!manual || !this.processPromise) return { status: 'busy' };
        // Let a scheduled attempt finish its current safety check. If it deferred
        // because telemetry/tutorial was active, immediately retry through the
        // explicit manual path rather than making the user click a second time.
        await this.processPromise.catch(() => {});
        await new Promise(resolve => window.setTimeout(resolve, 0));
        if (this.stopped || !this.pendingRelease) return { status: 'already_handled' };
        if (this.busy) return { status: 'busy' };
        return await this.processPendingUpdate({ manual: true });
      }
      if (!manual && Date.now() < this.nextAttemptAt) return { status: 'backoff' };
      if (!manual && (!this.isIdleNow() || this.isLearningActive())) return { status: 'waiting_for_idle' };
      if (manual) this.nextAttemptAt = 0;

      this.busy = true;
      const processTask = this.runPendingUpdateProcess({ manual });
      this.processPromise = processTask;
      try {
        return await processTask;
      } finally {
        if (this.processPromise === processTask) this.processPromise = null;
        this.busy = false;
      }
    }

    async runPendingUpdateProcess({ manual = false } = {}) {
      let pauseState = null;
      try {
        const telemetry = this.host.telemetry;
        if (!telemetry || typeof telemetry.pauseForUpdate !== 'function') {
          throw new Error('telemetry_update_pause_unavailable');
        }
        // Telemetry 6.4 records for the whole Obsidian session, not only while a
        // lesson is open. Both scheduled and manual installs must seal that session.
        // Pending uploads may remain on disk; the updater never replaces logs/spools.
        pauseState = await telemetry.pauseForUpdate();

        const snapshot = await this.telemetrySafetySnapshot({ allowPendingUploads: true });
        const safety = AutoUpdaterCore.evaluateSafety({
          tutorialActive: manual ? false : this.isLearningActive(),
          controllerBusy: manual ? false : Boolean(this.host.controller?.isBusy),
          telemetrySafe: snapshot.safe === true,
          saveQueueSafe: true,
        });
        if (!safety.safe) {
          throw new Error(`${manual ? 'manual_' : ''}update_safety_blocked_${safety.blockers.join('_')}`);
        }

        await this.host.saveQueued(this.host.data);
        if (!manual && (!this.isIdleNow() || this.isLearningActive())) {
          throw new Error('idle_gate_changed_before_download');
        }

        const release = this.pendingRelease;
        await this.persistState({ update_status: 'downloading', pending_version: release.version, last_attempt_utc: new Date().toISOString() });
        const stageDir = await this.downloadAndVerifyRelease(release);
        if (!manual && (!this.isIdleNow() || this.isLearningActive())) {
          throw new Error('idle_gate_changed_after_download');
        }

        const finalSnapshot = await this.telemetrySafetySnapshot({ allowPendingUploads: true });
        if (!finalSnapshot.safe) {
          throw new Error(`update_final_safety_blocked_${(finalSnapshot.blockers || []).join('_')}`);
        }
        if (!manual && (!this.isIdleNow() || this.isLearningActive())) {
          throw new Error('idle_gate_changed_before_install');
        }

        const applyResult = await this.applyRelease(release, stageDir, { manual, pauseState });
        return { status: applyResult?.status || 'updated', version: release.version, manual };
      } catch (error) {
        this.failureCount += 1;
        const backoff = Math.min(6 * 60 * 60 * 1000, 60 * 1000 * (2 ** Math.min(this.failureCount, 8)));
        this.nextAttemptAt = Date.now() + backoff;
        const code = String(error?.message || 'update_apply_failed').slice(0, 80);
        console.warn('[Learning Coach Updater] Update deferred safely:', code);
        await this.persistState({ update_status: 'deferred', last_error_code: code, pending_version: this.pendingRelease?.version ?? null }).catch(() => {});
        if (pauseState && !this.stopped && !this.host.unloading) {
          const courseState = this.host.data?.courses?.[this.host.activeCourseId] || this.host.data?.tutorial;
          if (pauseState.tutorialWasActive && !this.host.controller &&
              courseState?.active && courseState?.stage !== 'FINISHED') {
            try {
              if (typeof this.host.startCourse === 'function') await this.host.startCourse(this.host.activeCourseId || 'markdown', false);
              else if (typeof this.host.start === 'function') await this.host.start(false);
            } catch (resumeError) {
              console.error('[Learning Coach Updater] Tutorial resume after deferred update was deferred.', resumeError);
            }
          }
          await this.host.telemetry?.resumeAfterUpdate?.(pauseState, manual ? 'manual_update_failed' : 'scheduled_update_deferred');
        }
        return { status: 'deferred', error: code, manual };
      }
    }

    async downloadAndVerifyRelease(release) {
      const stageRoot = path.join(this.pluginDir, STAGING_DIR_NAME);
      const stageDir = path.join(stageRoot, release.release_id);
      await fsp.mkdir(stageDir, { recursive: true, mode: 0o700 });
      for (const file of release.files) {
        const finalPath = path.join(stageDir, file.path);
        const partPath = `${finalPath}.part`;
        if (await exists(finalPath)) {
          const stat = await fsp.stat(finalPath);
          if (stat.size === file.size && await hashFile(finalPath) === file.sha256) continue;
          await fsp.unlink(finalPath);
        }
        await downloadResumable(file.url, partPath, file.size);
        const actualHash = await hashFile(partPath);
        if (actualHash !== file.sha256) {
          await fsp.unlink(partPath).catch(() => {});
          throw new Error(`file_hash_mismatch_${file.path}`);
        }
        await fsp.rename(partPath, finalPath);
        await verifyFileSyntax(finalPath, file.path);
      }

      const downloadedManifest = await readJson(path.join(stageDir, 'manifest.json'));
      if (downloadedManifest.id !== this.host.manifest.id || downloadedManifest.version !== release.version || downloadedManifest.minAppVersion !== release.min_app_version || downloadedManifest.isDesktopOnly !== true) {
        throw new Error('release_manifest_mismatch');
      }
      await verifyFileSyntax(path.join(stageDir, 'main.js'), 'main.js');
      await verifyFileSyntax(path.join(stageDir, 'telemetry-v4-worker.js'), 'telemetry-v4-worker.js');
      return stageDir;
    }

    async createBackupDirectory(release) {
      const backupRoot = path.join(this.pluginDir, BACKUP_DIR_NAME);
      await fsp.mkdir(backupRoot, { recursive: true, mode: 0o700 });
      await pruneBackups(this.pluginDir);
      const safeFrom = String(this.host.manifest.version || 'unknown').replace(/[^A-Za-z0-9._-]/g, '_');
      const safeTo = String(release.version).replace(/[^A-Za-z0-9._-]/g, '_');
      const backupName = `${Date.now()}-${safeFrom}-to-${safeTo}`;
      const backupDir = path.join(backupRoot, backupName);
      await fsp.mkdir(backupDir, { mode: 0o700 });
      for (const fileName of AutoUpdaterCore.ALLOWED_FILES) {
        const source = path.join(this.pluginDir, fileName);
        if (!(await exists(source))) throw new Error(`installed_file_missing_${fileName}`);
        await fsp.copyFile(source, path.join(backupDir, fileName));
      }
      return backupDir;
    }

    async applyRelease(release, stageDir, { manual = false, pauseState = null } = {}) {
      const manager = this.host.app?.plugins;
      const canReload = typeof manager?.disablePlugin === 'function' && typeof manager?.enablePlugin === 'function';
      const backupDir = await this.createBackupDirectory(release);
      const backupRelative = path.relative(this.pluginDir, backupDir);
      const journalPath = path.join(this.pluginDir, JOURNAL_NAME);
      const journal = {
        schema: 1,
        phase: 'prepared',
        from_version: this.host.manifest.version,
        to_version: release.version,
        backup_dir: backupRelative,
        release_id: release.release_id,
        files: [...AutoUpdaterCore.ALLOWED_FILES],
        file_hashes: Object.fromEntries(release.files.map(file => [file.path, file.sha256])),
        started_at_utc: new Date().toISOString(),
      };
      await atomicWriteJson(journalPath, journal);
      journal.phase = 'applying';
      await atomicWriteJson(journalPath, journal);
      let filesTouched = false;
      let pluginDisabled = false;

      try {
        // Persist the final controller snapshot before destroying its UI resources.
        await this.host.controller?.persistState?.();
        await this.host.saveQueued(this.host.data);
        // Persist the final controller snapshot before replacing files. A manual
        // update may proceed while the learner is active because telemetry has
        // already been paused and the session has been durably sealed.
        await this.host.stop(false);
        if (!manual && (!this.isIdleNow() || this.isLearningActive())) throw new Error('idle_gate_changed_before_install');
        const preInstallSnapshot = await this.telemetrySafetySnapshot({ allowPendingUploads: true });
        if (!preInstallSnapshot.safe) throw new Error('telemetry_gate_changed_before_install');
        for (const fileName of AutoUpdaterCore.ALLOWED_FILES) {
          const source = path.join(stageDir, fileName);
          const target = path.join(this.pluginDir, fileName);
          const temporary = `${target}.pkm-new`;
          await fsp.copyFile(source, temporary);
          const handle = await fsp.open(temporary, 'r+');
          try { await handle.sync(); } finally { await handle.close(); }
          filesTouched = true;
          await fsp.unlink(target).catch(error => { if (error.code !== 'ENOENT') throw error; });
          await fsp.rename(temporary, target);
        }

        const installedManifest = await readJson(path.join(this.pluginDir, 'manifest.json'));
        if (installedManifest.id !== this.host.manifest.id || installedManifest.version !== release.version) {
          throw new Error('installed_manifest_verification_failed');
        }
        for (const file of release.files) {
          if (await hashFile(path.join(this.pluginDir, file.path)) !== file.sha256) throw new Error(`installed_hash_mismatch_${file.path}`);
        }
        journal.phase = 'installed';
        journal.installed_at_utc = new Date().toISOString();
        await atomicWriteJson(journalPath, journal);
        await this.persistState({ update_status: canReload ? 'reloading' : 'installed_pending_restart', pending_version: release.version });

        if (!canReload) {
          // No stable PluginManager reload API: leave verified files in place for next Obsidian launch.
          // The old runtime remains active, so explicitly resume the logger and retry worker.
          if (pauseState?.tutorialWasActive) {
            const courseState = this.host.data?.courses?.[this.host.activeCourseId] || this.host.data?.tutorial;
            if (courseState?.active && courseState?.stage !== 'FINISHED' && !this.host.controller) {
              if (typeof this.host.startCourse === 'function') await this.host.startCourse(this.host.activeCourseId || 'markdown', false);
              else if (typeof this.host.start === 'function') await this.host.start(false);
            }
          }
          await this.host.telemetry?.resumeAfterUpdate?.(
            pauseState,
            manual ? 'manual_update_installed_pending_restart' : 'scheduled_update_installed_pending_restart'
          );
          this.pendingRelease = null;
          this.onunload();
          return { status: 'installed_pending_restart' };
        }

        const pluginId = this.host.manifest.id;
        await manager.disablePlugin(pluginId);
        pluginDisabled = true;
        await manager.enablePlugin(pluginId);
        pluginDisabled = false;
        await new Promise(resolve => setTimeout(resolve, 1200));
        const loaded = manager.plugins?.[pluginId] ?? manager.plugins?.get?.(pluginId) ?? null;
        const loadedVersion = loaded?.manifest?.version ?? manager.manifests?.[pluginId]?.version ?? null;
        if (loadedVersion !== release.version || typeof loaded?.telemetry?.getUpdateSafetySnapshot !== 'function' || !loaded?.updater) {
          throw new Error('plugin_reload_health_check_failed');
        }
        await loaded.updater.persistState({
          update_status: 'installed',
          pending_version: null,
          last_error_code: null,
          installed_version: release.version,
        }).catch(error => console.warn('[Learning Coach Updater] Installed status could not be saved:', error));
        this.pendingRelease = null;
        this.failureCount = 0;
        return { status: 'updated' };
      } catch (error) {
        try {
          if (!filesTouched) {
            await fsp.unlink(journalPath).catch(() => {});
            await fsp.rm(backupDir, { recursive: true, force: true });
            await cleanupStage(this.pluginDir, journal.release_id);
            this.host.telemetry?.startPendingRetryWorker?.();
            throw error;
          }
          if (canReload && !pluginDisabled) await manager.disablePlugin(this.host.manifest.id).catch(() => {});
          await restoreFromBackup(this.pluginDir, journal);
          await fsp.unlink(journalPath).catch(() => {});
          await cleanupStage(this.pluginDir, journal.release_id);
          if (canReload) await manager.enablePlugin(this.host.manifest.id);
          await this.persistState({ update_status: 'rolled_back', pending_version: null, last_error_code: String(error?.message || 'rollback_after_update_failure').slice(0, 80) }).catch(() => {});
        } catch (rollbackError) {
          if (rollbackError === error) throw error;
          console.error('[Learning Coach Updater] Automatic rollback needs manual attention:', rollbackError);
          await this.persistState({ update_status: 'rollback_failed', last_error_code: 'rollback_failed' }).catch(() => {});
        }
        throw error;
      }
    }
  }

  return { AutoUpdater, recoverInterruptedInstall };
})();

const LearningCoachResources = (() => { const module = { exports: {} };
'use strict';
// Local educational resources only. No recorder, automatic snapshots, uploads,
// data persistence, or scheduling of correctness-critical operations.
const {performance}=require('node:perf_hooks');
const os=require('node:os');
const kinds=Object.freeze(['education_cpu','education_io','education_worker']);
const now=()=>performance.now();
const finite=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const error=code=>Object.assign(new Error(code),{code});
const limits=Object.freeze({concurrency:2,cpu:1,io:1,queue:32,workers:1,cacheEntries:32,memoryBytes:8*1024*1024,pollMs:100,maxWaitMs:5000,freeRatio:.08,systemCpuRatio:.90,lagMs:40});
function options(overrides={}){
 const x={...limits,...overrides};
 for(const k of Object.keys(overrides))if(!Object.hasOwn(limits,k))throw error('unknown_resource_limit');
 for(const [k,min,max] of [['concurrency',1,4],['cpu',1,4],['io',1,4],['queue',1,128],['workers',1,2],['cacheEntries',1,128],['memoryBytes',1024,64*1024*1024],['pollMs',20,1000],['maxWaitMs',20,60000]])if(!integer(x[k],min,max))throw error('invalid_resource_limit');
 if(!finite(x.freeRatio)||x.freeRatio>1||!finite(x.systemCpuRatio)||x.systemCpuRatio>1||!finite(x.lagMs)||x.lagMs>1000||x.cpu>x.concurrency||x.io>x.concurrency||x.workers>x.cpu)throw error('invalid_resource_policy');
 return Object.freeze(x);
}
class PerformanceMonitor {
 constructor(clock=now){this.clock=clock;this.stats=Object.fromEntries(['interactive',...kinds].map(k=>[k,{count:0,failed:0,total_ms:0,max_ms:0}]));}
 begin(kind){const s=this.stats[kind];if(!s)throw error('unknown_resource_kind');const t=this.clock();let done=false;return failed=>{if(done)return;done=true;const ms=Math.max(0,this.clock()-t);s.count++;s.total_ms+=ms;s.max_ms=Math.max(s.max_ms,ms);if(failed)s.failed++;};}
 report(){return Object.fromEntries(Object.entries(this.stats).map(([k,s])=>[k,{...s,mean_ms:s.count?s.total_ms/s.count:null}]));}
}
class SystemPressureMonitor {
 constructor(policy,{clock=now,system=os,proc=process}={}){this.policy=policy;this.clock=clock;this.system=system;this.proc=proc;this.last=null;this.cpuBaseline=null;this.hostCpuBaseline=null;}
 sample(lag=null){
  let free=null,total=null,cpu=null,rss=null,heap=null,hostCpu=null;
  try{const t=this.system.totalmem(),f=this.system.freemem();if(finite(t)&&t>0&&finite(f)&&f<=t){free=f;total=t;}}catch{}
  try{
   const t=this.clock(),u=this.proc.cpuUsage(),mem=this.proc.memoryUsage();
   rss=finite(mem.rss)?mem.rss:null;heap=finite(mem.heapUsed)?mem.heapUsed:null;
   const us=u.user+u.system;
   if(finite(us)){
    if(!this.cpuBaseline)this.cpuBaseline={t,us};
    else if(t-this.cpuBaseline.t>=250){const d=us-this.cpuBaseline.us;cpu=d>=0?d/((t-this.cpuBaseline.t)*10):null;this.cpuBaseline={t,us};}
    else cpu=this.last?.process_cpu_percent_one_core??null;
   }
  }catch{}
  try{
   const t=this.clock(),prev=this.hostCpuBaseline;
   if(!prev||t-prev.t>=250){
    const cpus=this.system.cpus();let idle=0,totalTicks=0;
    for(const c of cpus){idle+=c.times.idle;totalTicks+=Object.values(c.times).reduce((a,v)=>a+v,0);}
    if(cpus.length&&finite(idle)&&finite(totalTicks)){
     if(prev&&prev.cores===cpus.length&&totalTicks>prev.totalTicks&&idle>=prev.idle&&idle-prev.idle<=totalTicks-prev.totalTicks)hostCpu=1-(idle-prev.idle)/(totalTicks-prev.totalTicks);
     this.hostCpuBaseline={t,idle,totalTicks,cores:cpus.length};
    }
   }else hostCpu=this.last?.system_cpu_busy_ratio??null;
  }catch{}
  const ratio=total===null?null:free/total,loop=finite(lag)?lag:null;
  const reasons=[];if(ratio!==null&&ratio<this.policy.freeRatio)reasons.push('low_system_free_memory');if(loop!==null&&loop>=this.policy.lagMs)reasons.push('event_loop_delay');if(hostCpu!==null&&hostCpu>=this.policy.systemCpuRatio)reasons.push('system_cpu_busy');
  this.last={level:reasons.length?'high':ratio===null&&loop===null&&hostCpu===null?'unknown':'normal',reasons,system_free_bytes:free,system_total_bytes:total,system_free_ratio:ratio,system_cpu_busy_ratio:hostCpu,process_cpu_percent_one_core:cpu,process_rss_bytes:rss,process_heap_bytes:heap,event_loop_delay_ms:loop};
  return this.last;
 }
}
// Adaptive admission only for explicitly optional educational jobs.
// Fixed hard limits remain in force in every mode, including Observe.
const resourceModes=Object.freeze(['adaptive','efficiency','balanced','performance','observe']);
function normalizeResourceMode(mode){return resourceModes.includes(mode)?mode:'adaptive';}
const tierNames=['efficiency','balanced','performance'];
class AdaptivePolicy {
 constructor(policy,{mode='adaptive',clock=now}={}){
  this.policy=policy;this.clock=clock;this.mode=normalizeResourceMode(mode);this.tier=1;
  this.changedAt=clock();this.healthy=0;this.transitions=0;this.lastActivity=-Infinity;
  this.ioMean=null;this.ioCount=0;this.ioAt=-Infinity;this.lastDecision=null;
 }
 setMode(mode){
  if(!resourceModes.includes(mode))throw error('invalid_resource_mode');
  if(mode===this.mode)return;
  this.mode=mode;this.tier=1;this.healthy=0;this.changedAt=this.clock();
 }
 noteInteractive(){this.lastActivity=this.clock();}
 observeIO(ms){if(!finite(ms))return;const t=this.clock();if(t-this.ioAt>30000){this.ioCount=0;this.ioMean=null;}
  this.ioMean=this.ioMean===null?ms:this.ioMean*.75+ms*.25;this.ioCount=Math.min(1000,this.ioCount+1);this.ioAt=t;}
 shift(tier,t){if(tier===this.tier)return;this.tier=tier;this.changedAt=t;this.transitions++;}
 decide(p,{fresh=false,onBattery=null}={}){
  const t=this.clock(),recent=t-this.lastActivity<1500;
  const cpu=p?.system_cpu_busy_ratio,free=p?.system_free_ratio,lag=p?.event_loop_delay_ms;
  const high=p?.level==='high'||(finite(cpu)&&cpu>=this.policy.systemCpuRatio)||(finite(free)&&free<this.policy.freeRatio)||(finite(lag)&&lag>=this.policy.lagMs);
  const known=finite(cpu)&&cpu<=1&&finite(free)&&free<=1;
  const slowIO=this.ioCount>=3&&t-this.ioAt<=30000&&this.ioMean>=100;
  const reasons=[];
  if(high)reasons.push('high_pressure');
  if(!known)reasons.push('incomplete_pressure');
  if(recent)reasons.push('recent_education_interaction');
  if(onBattery===true)reasons.push('battery');
  if(slowIO)reasons.push('optional_io_wall_slow');
  if(finite(cpu)&&cpu>=.70)reasons.push('cpu_busy');
  if(finite(free)&&free<.15)reasons.push('low_free_memory');
  if(finite(lag)&&lag>=20)reasons.push('loop_delay');
  const caution=reasons.length>0;
  if(this.mode==='adaptive'){
   if(caution){this.healthy=0;this.shift(0,t);}
   else if(fresh){
    this.healthy=Math.min(3,this.healthy+1);
    // One tier at a time; promotions require independent healthy samples and dwell.
    if(this.healthy>=3&&t-this.changedAt>=5000&&this.tier<2){this.shift(this.tier+1,t);this.healthy=0;}
   }
  }
  const effective=this.mode==='adaptive'?tierNames[this.tier]:this.mode;
  const caps=effective==='efficiency'?{concurrency:1,cpu:1,io:1,workers:1,cacheFraction:.25}:
    effective==='balanced'?{concurrency:2,cpu:1,io:1,workers:1,cacheFraction:.5}:
    {concurrency:this.policy.concurrency,cpu:this.policy.cpu,io:this.policy.io,workers:this.policy.workers,cacheFraction:1};
  const decision={mode:this.mode,effective,concurrency:Math.min(caps.concurrency,this.policy.concurrency),cpu:Math.min(caps.cpu,this.policy.cpu),io:Math.min(caps.io,this.policy.io),workers:Math.min(caps.workers,this.policy.workers),
    cache_limit_bytes:Math.floor(this.policy.memoryBytes*caps.cacheFraction),
    defer:effective!=='observe'&&(high||(this.mode==='adaptive'&&recent)),
    reasons,healthy_samples:this.healthy,transitions:this.transitions,on_battery:typeof onBattery==='boolean'?onBattery:null,
    optional_io_wall_ewma_ms:this.ioCount>=3&&t-this.ioAt<=30000?this.ioMean:null};
  this.lastDecision=decision;return decision;
 }
 report(){return this.lastDecision?{...this.lastDecision,reasons:[...this.lastDecision.reasons]}:null;}
}
// Optional, lazy browser battery hint. Never persist or transmit battery data;
// no battery level, device identity, new polling timer or permission bypass.
class BatteryHint {
 constructor(navigatorObject){this.navigator=navigatorObject;this.started=false;this.closed=false;this.battery=null;this.value=null;this.listener=null;}
 start(){
  if(this.started||this.closed)return;this.started=true;
  if(typeof this.navigator?.getBattery!=='function')return;
  Promise.resolve().then(()=>this.navigator.getBattery()).then(b=>{
   if(this.closed||!b||typeof b.addEventListener!=='function'||typeof b.removeEventListener!=='function')return;
   this.battery=b;this.listener=()=>{this.value=typeof b.charging==='boolean'?!b.charging:null;};
   this.listener();b.addEventListener('chargingchange',this.listener);
  }).catch(()=>{this.value=null;});
 }
 close(){this.closed=true;if(this.battery&&this.listener)this.battery.removeEventListener('chargingchange',this.listener);this.battery=null;this.listener=null;this.value=null;}
}
class MemoryManager {
 constructor(policy){this.maxBytes=policy.memoryBytes;this.cacheLimit=policy.memoryBytes;this.maxEntries=policy.cacheEntries;this.cache=new Map();this.cacheBytes=0;this.reservedBytes=0;this.evictions=0;this.closed=false;}
 get(key){if(!this.cache.has(key))return undefined;const item=this.cache.get(key);this.cache.delete(key);this.cache.set(key,item);return item.value;}
 evictOne(){const k=this.cache.keys().next().value;if(k===undefined)return false;const v=this.cache.get(k);this.cache.delete(k);this.cacheBytes-=v.bytes;this.evictions++;return true;}
 reserve(bytes){if(this.closed||!integer(bytes,0,this.maxBytes)||this.reservedBytes+bytes>this.maxBytes)return null;
  while((this.cacheBytes+this.reservedBytes+bytes>this.maxBytes||this.cacheBytes>Math.max(0,this.cacheLimit-this.reservedBytes-bytes))&&this.evictOne()){}
  if(this.cacheBytes+this.reservedBytes+bytes>this.maxBytes)return null;
  this.reservedBytes+=bytes;let done=false;return ()=>{if(done)return;done=true;this.reservedBytes-=bytes;};
 }
 set(key,value,bytes){
  if(this.closed||typeof key!=='string'||!key||key.length>100||!integer(bytes,0,this.maxBytes)||this.reservedBytes+bytes>this.cacheLimit)return false;
  const prior=this.cache.get(key);if(prior){this.cache.delete(key);this.cacheBytes-=prior.bytes;}
  while((this.cache.size>=this.maxEntries||this.cacheBytes+this.reservedBytes+bytes>this.cacheLimit)&&this.evictOne()){}
  if(this.cacheBytes+this.reservedBytes+bytes>this.cacheLimit)return false;
  this.cache.set(key,{value,bytes});this.cacheBytes+=bytes;return true;
 }
 setCacheLimit(bytes){if(!integer(bytes,0,this.maxBytes))throw error('invalid_cache_limit');this.cacheLimit=bytes;while(this.cacheBytes>Math.max(0,bytes-this.reservedBytes)&&this.evictOne()){};}
 clear(){this.cache.clear();this.cacheBytes=0;}
 close(){this.closed=true;this.clear();}
 report(){return {budget_bytes:this.maxBytes,cache_limit_bytes:this.cacheLimit,cache_entries:this.cache.size,cache_bytes:this.cacheBytes,reserved_bytes:this.reservedBytes,evictions:this.evictions,scope:'caller-estimated owned allocations, not a process RAM limit'};}
}
class HealthMonitor {
 constructor(){this.counters={accepted:0,completed:0,failed:0,queue_full:0,memory_rejected:0,expired:0,cancelled:0,pressure_waits:0,worker_failures:0};this.peakQueue=0;this.peakActive=0;}
 add(key){this.counters[key]++;}
 report(){return {...this.counters,peak_queue:this.peakQueue,peak_active:this.peakActive};}
}
class IOCoordinator {
 constructor(limit){this.limit=limit;this.active=0;}
 canStart(){return this.active<this.limit;}
 acquire(){if(!this.canStart())return null;this.active++;let done=false;return ()=>{if(!done){done=true;this.active--;}};}
}
class TaskScheduler {
 constructor(policy,{pressure,memory,monitor,health,io,adaptive,battery,clock=now}){
  Object.assign(this,{policy,pressure,memory,monitor,health,io,adaptive,battery,clock});this.lastSampleAt=-Infinity;this.lastPressure=null;this.decision=null;
  this.queue=[];this.running=new Set();this.cpuActive=0;this.workerActive=0;this.timer=null;this.timerDue=null;this.lag=null;this.closed=false;this.pumping=false;
 }
 enqueue(kind,work,{bytes=0,priority='normal',waitMs=this.policy.maxWaitMs,signal}={}){
  if(this.closed)return Promise.reject(error('resource_closed'));
  if(!kinds.includes(kind)||typeof work!=='function'||!['normal','low'].includes(priority)||!integer(bytes,0,this.policy.memoryBytes)||!integer(waitMs,1,this.policy.maxWaitMs))return Promise.reject(error('invalid_resource_task'));
  if(signal!==undefined&&(!signal||typeof signal.addEventListener!=='function'||typeof signal.removeEventListener!=='function'||typeof signal.aborted!=='boolean'))return Promise.reject(error('invalid_resource_signal'));
  if(signal?.aborted)return Promise.reject(error('resource_cancelled'));
  if(this.queue.length>=this.policy.queue){this.health.add('queue_full');return Promise.reject(error('resource_queue_full'));}
  // Include admitted queued inputs in the estimated owned-memory budget.
  const releaseMem=this.memory.reserve(bytes);
  if(!releaseMem){this.health.add('memory_rejected');return Promise.reject(error('resource_memory_budget'));}
  return new Promise((resolve,reject)=>{
   const t={kind,work,bytes,priority,expires:this.clock()+waitMs,resolve,reject,signal,controller:new AbortController(),remove:null,releaseMem};
   const abort=()=>{if(this.running.has(t))t.controller.abort();else if(this.queue.includes(t)){this.queue.splice(this.queue.indexOf(t),1);this.reject(t,'resource_cancelled','cancelled');this.pump();}};
   if(signal){try{signal.addEventListener('abort',abort,{once:true});t.remove=()=>signal.removeEventListener('abort',abort);}catch(e){releaseMem();reject(error('invalid_resource_signal'));return;}}
   this.queue.push(t);this.battery.start();this.health.add('accepted');this.health.peakQueue=Math.max(this.health.peakQueue,this.queue.length);this.pump();
  });
 }
 reject(t,code,count){t.remove?.();t.releaseMem();this.health.add(count);t.reject(error(code));}
 wake(){
  if(this.closed||!this.queue.length||this.timer!==null)return;
  const delay=Math.max(1,Math.min(this.policy.pollMs,...this.queue.map(t=>t.expires-this.clock())));
  this.timerDue=this.clock()+delay;
  this.timer=setTimeout(()=>{this.timer=null;this.lag=Math.max(0,this.clock()-this.timerDue);this.timerDue=null;this.pump();},delay);
 }
 evaluate(force=false){
  const t=this.clock();let fresh=false;
  if(t-this.lastSampleAt>=1000){this.lastSampleAt=t;fresh=true;try{this.lastPressure=this.pressure.sample(this.lag);}catch{this.lastPressure={level:'unknown'};}}
  this.decision=this.adaptive.decide(this.lastPressure,{fresh,onBattery:this.battery.value});
  this.memory.setCacheLimit(this.decision.cache_limit_bytes);return this.decision;
 }
 pump(){
  if(this.closed||this.pumping)return;this.pumping=true;
  try{
   if(this.timer!==null){clearTimeout(this.timer);this.timer=null;this.timerDue=null;}
   const t0=this.clock();
   for(let i=this.queue.length-1;i>=0;i--)if(this.queue[i].expires<=t0){const [t]=this.queue.splice(i,1);this.reject(t,'resource_deadline','expired');}
   if(!this.queue.length)return;
   const decision=this.evaluate();
   if(decision.defer){this.health.add('pressure_waits');return;}
   // FIFO within priority; allow an available lane to progress. A low-priority
   // job may expire rather than starve the renderer or bypass limits.
   while(this.running.size<decision.concurrency){
    const eligible=t=>t.kind==='education_io'?this.io.active<decision.io&&this.io.canStart():this.cpuActive<decision.cpu&&(t.kind!=='education_worker'||this.workerActive<decision.workers);
    const order=[...this.queue.filter(t=>t.priority==='normal'),...this.queue.filter(t=>t.priority==='low')];
    const chosen=order.find(eligible);
    if(!chosen)break;
    this.queue.splice(this.queue.indexOf(chosen),1);
    const isIO=chosen.kind==='education_io',releaseIO=isIO?this.io.acquire():null;
    if(!isIO)this.cpuActive++;
    if(chosen.kind==='education_worker')this.workerActive++;
    this.running.add(chosen);this.health.peakActive=Math.max(this.health.peakActive,this.running.size);
    const finish=this.monitor.begin(chosen.kind),startedAt=this.clock();
    const settle=(failed,value)=>{
     this.running.delete(chosen);chosen.releaseMem();releaseIO?.();if(!isIO)this.cpuActive--;if(chosen.kind==='education_worker')this.workerActive--;chosen.remove?.();
     if(isIO&&!failed)this.adaptive.observeIO(Math.max(0,this.clock()-startedAt));
     finish(failed);this.health.add(failed?'failed':'completed');if(failed)chosen.reject(value);else chosen.resolve(value);this.pump();
    };
    Promise.resolve().then(()=>{if(chosen.controller.signal.aborted)throw error('resource_cancelled');return chosen.work(chosen.controller.signal);}).then(v=>settle(false,v),e=>settle(true,e));
   }
  }finally{this.pumping=false;this.wake();}
 }
 close(){
  if(this.closed)return;this.closed=true;this.battery.close();if(this.timer!==null)clearTimeout(this.timer);this.timer=null;this.timerDue=null;
  for(const t of this.queue.splice(0))this.reject(t,'resource_closed','cancelled');
  // Cooperative cancellation of active optional work; never terminate arbitrary
  // callbacks or claim they have stopped until they actually settle.
  for(const t of this.running)t.controller.abort();
 }
 report(){return {queued:this.queue.length,active:this.running.size,cpu_active:this.cpuActive,worker_slots_active:this.workerActive,io_active:this.io.active,timer_active:this.timer!==null,closed:this.closed};}
}
// Fixed pure educational operation. No arbitrary worker source or filesystem IO.
function summarizeDemoText(text){let lines=1,words=0,inWord=false;for(const c of text){if(c==='\n')lines++;if(/\s/u.test(c))inWord=false;else if(!inWord){words++;inWord=true;}}return {utf16_units:text.length,lines,words};}
const workerCode="'use strict';const {parentPort,workerData}=require('node:worker_threads');const summarize="+summarizeDemoText.toString()+";parentPort.postMessage(summarize(workerData));";
// Chromium renderer uses its native Web Worker API, not Electron's optional
// Node worker_threads bridge. Both execute exactly the same fixed pure function.
const browserWorkerCode="'use strict';const summarize="+summarizeDemoText.toString()+";self.onmessage=e=>self.postMessage(summarize(e.data));";
function openEducationalWorker(text,environment){
 if(environment){
  if(typeof environment.Worker!=='function'||typeof environment.Blob!=='function'||typeof environment.URL?.createObjectURL!=='function'||typeof environment.URL?.revokeObjectURL!=='function')throw error('resource_web_worker_unavailable');
  const url=environment.URL.createObjectURL(new environment.Blob([browserWorkerCode],{type:'text/javascript'}));
  let worker;
  try{worker=new environment.Worker(url);}catch{environment.URL.revokeObjectURL(url);throw error('resource_web_worker_start_failed');}
  let stopped=false;
  return {backend:'web_worker',worker,listen(message,failed){
   worker.addEventListener('message',e=>message(e.data),{once:true});
   worker.addEventListener('error',e=>{e.preventDefault?.();failed('resource_web_worker_failed');},{once:true});
   worker.addEventListener('messageerror',()=>failed('resource_worker_message_failed'),{once:true});
   worker.postMessage(text);
  },async stop(){if(stopped)return;stopped=true;try{worker.terminate();}finally{environment.URL.revokeObjectURL(url);}}};
 }
 let worker;
 try{const {Worker}=require('node:worker_threads');worker=new Worker(workerCode,{eval:true,workerData:text,resourceLimits:{maxOldGenerationSizeMb:32,maxYoungGenerationSizeMb:8}});}
 catch{throw error('resource_node_worker_start_failed');}
 return {backend:'node_thread',worker,listen(message,failed){
  worker.once('message',message);worker.once('error',()=>failed('resource_worker_failed'));worker.once('exit',()=>failed('resource_worker_no_result'));
 },async stop(){await worker.terminate();}};
}
function validSummary(v,text){return v&&v.utf16_units===text.length&&integer(v.lines,1,text.length+1)&&integer(v.words,0,text.length);}
class WorkerManager {
 constructor(policy,health,{environment=typeof window!=='undefined'&&window.document?window:null}={}){
  this.limit=policy.workers;this.health=health;this.active=new Map();this.closed=false;this.environment=environment;this.backend=environment?'web_worker':'node_thread';
 }
 runDemoSummary(text,signal){
  if(this.closed||signal?.aborted)return Promise.reject(error('resource_cancelled'));
  if(typeof text!=='string'||text.length>131072)return Promise.reject(error('invalid_educational_input'));
  if(this.active.size>=this.limit)return Promise.reject(error('resource_worker_limit'));
  return new Promise((resolve,reject)=>{
   let handle;try{handle=openEducationalWorker(text,this.environment);}catch(e){this.health.add('worker_failures');reject(error(e?.code||'resource_worker_start_failed'));return;}
   let settled=false,timer=null;
   const done=(failure,value)=>{
    if(settled)return;settled=true;if(timer!==null)clearTimeout(timer);signal?.removeEventListener('abort',abort);
    // Node waits for exit; Web Worker terminate is synchronous and has no exit ack.
    Promise.resolve().then(()=>handle.stop()).then(()=>{this.active.delete(handle.worker);if(failure)reject(value);else resolve(value);},()=>{this.active.delete(handle.worker);this.health.add('worker_failures');reject(error('resource_worker_termination_failed'));});
   };
   const abort=()=>done(true,error('resource_cancelled'));
   const fail=code=>{if(settled)return;this.health.add('worker_failures');done(true,error(code));};
   this.active.set(handle.worker,abort);
   timer=setTimeout(()=>fail('resource_worker_execution_timeout'),10000);
   try{
    signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted){abort();return;}
    handle.listen(v=>{if(!validSummary(v,text)){fail('resource_worker_invalid_result');return;}done(false,{utf16_units:v.utf16_units,lines:v.lines,words:v.words});},fail);
   }catch{fail('resource_worker_message_failed');}
  });
 }
 close(){this.closed=true;for(const abort of this.active.values())abort();}
 report(){return {limit:this.limit,active:this.active.size,closed:this.closed,backend:this.backend};}
}
class ResourceManager {
 constructor(overrides={},deps={}){
  this.policy=options(overrides);this.clock=deps.clock||now;this.adaptive=new AdaptivePolicy(this.policy,{clock:this.clock,mode:deps.mode});this.battery=new BatteryHint(deps.navigator??(typeof window!=='undefined'?window.navigator:null));this.performance=new PerformanceMonitor(this.clock);
  this.pressure=deps.pressure||new SystemPressureMonitor(this.policy,{clock:this.clock});this.memory=new MemoryManager(this.policy);this.health=new HealthMonitor();this.io=new IOCoordinator(this.policy.io);this.workers=new WorkerManager(this.policy,this.health);
  this.scheduler=new TaskScheduler(this.policy,{pressure:this.pressure,memory:this.memory,monitor:this.performance,health:this.health,io:this.io,adaptive:this.adaptive,battery:this.battery,clock:this.clock});
  this.memory.setCacheLimit(this.adaptive.decide(null).cache_limit_bytes);
 }
 // Inline, synchronous measurement only. User-facing work is never deferred.
 measureInteractive(work){this.noteInteractive();const done=this.performance.begin('interactive');try{const result=work();done(false);return result;}catch(e){done(true);throw e;}}
 schedule(kind,work,opts){if(kind==='education_worker')return Promise.reject(error('use_fixed_worker_api'));return this.scheduler.enqueue(kind,work,opts);}
 summarizeDemoInWorker(text,opts={}){
  if(typeof text!=='string'||text.length>131072)return Promise.reject(error('invalid_educational_input'));
  return this.scheduler.enqueue('education_worker',signal=>this.workers.runDemoSummary(text,signal),{...opts,bytes:Math.max(text.length*4,1024)});
 }
 close(){this.scheduler.close();this.workers.close();this.memory.close();}
 noteInteractive(){if(!this.scheduler.closed)this.adaptive.noteInteractive();}
 setMode(mode){if(this.scheduler.closed)throw error('resource_closed');this.adaptive.setMode(mode);const d=this.adaptive.decide(this.scheduler.lastPressure,{onBattery:this.battery.value});this.memory.setCacheLimit(d.cache_limit_bytes);if(this.scheduler.queue.length)this.scheduler.pump();}
 samplePressure(){if(this.scheduler.closed)return this.pressure.last??null;this.scheduler.evaluate();return this.scheduler.lastPressure;}
 report(){return {schema_version:'2.0.0',adaptive:this.adaptive.report(),scope:'educational-only local aggregates; optional admission, no OS quotas; no automatic recording or uploads',policy:this.policy,performance:this.performance.report(),pressure:this.pressure.last??null,scheduler:this.scheduler.report(),workers:this.workers.report(),memory:this.memory.report(),health:this.health.report()};}
}
module.exports={ResourceManager,PerformanceMonitor,SystemPressureMonitor,TaskScheduler,WorkerManager,MemoryManager,IOCoordinator,HealthMonitor,summarizeDemoText,options,AdaptivePolicy,BatteryHint,normalizeResourceMode,resourceModes};

return module.exports; })();
// ---- 10-plugin-and-settings.js ----
// ============================================================================
// Plugin lifecycle, course-specific progress, native Sidebar View and Settings.
// Previous v5.8.2 data.tutorial is migrated into data.courses.markdown once.
// ============================================================================
class MarkdownLearningCoachV5Plugin extends Plugin {
  async onload() {
    // Recover an interrupted signed update before trusting the installed runtime files.
    await PluginAutoUpdater.recoverInterruptedInstall(this);
    const loaded = await this.loadData();
    this.data = loaded && typeof loaded === 'object' && !Array.isArray(loaded) ? loaded : {};
    this.settings = normalizeSettings(this.data.settings);
    this.saveQueued = createSaveQueue(snapshot => this.saveData(snapshot));
    const savedCourses = this.data.courses;
    this.data.courses = savedCourses && typeof savedCourses === 'object' && !Array.isArray(savedCourses) ? savedCourses : {};
    if (!this.data.courses.markdown && this.data.tutorial && typeof this.data.tutorial === 'object') {
      // Only copy the old progress; never reset the user's notes or Vault.
      this.data.courses.markdown = JSON.parse(JSON.stringify(this.data.tutorial));
    }
    this.activeCourseId = isCourseAvailable(this.data.activeCourseId) ? this.data.activeCourseId : 'markdown';
    this.data.activeCourseId = this.activeCourseId;
    this.controller = null;
    this.generation = 0;
    this.unloading = false;
    this.transitioning = false;
    this.educationalResources = new LearningCoachResources.ResourceManager({concurrency:3,cpu:2},{mode:LearningCoachResources.normalizeResourceMode(this.data.educationResourceMode)});
    this.data.educationResourceMode = this.educationalResources.adaptive.mode;
    for(const mode of LearningCoachResources.resourceModes)this.addCommand({id:'education-resource-mode-'+mode,name:'Educational resource mode: '+mode,callback:async()=>{
      await this.setEducationalResourceMode(mode);new Notice('Educational resources: '+mode);
    }});
    this.addCommand({id:'education-resource-report',name:'گزارش منابع محلی بخش آموزش',callback:()=>{
      this.educationalResources.samplePressure();
      const modal=new Modal(this.app);modal.titleEl.setText('Learning Coach — Educational resources');
      modal.contentEl.createEl('pre',{text:JSON.stringify(this.educationalResources.report(),null,2)});modal.open();
    }});
    this.performanceManager = new LearningCoachPerformance.PerformanceManager({queue:()=>{
      const t=this.telemetry || this.researchRecorder?.telemetry;
      return t?.settings ? {bytes:t.queueBytes||0,limit:Number(t.settings.maxBufferedBytes),records:t.queue?.length||0,recordLimit:Number(t.settings.maxBufferedRecords)} : null;
    }});
    this.performanceManager.start();
    this.addCommand({id:'performance-report',name:'گزارش عملکرد محلی Learning Coach',callback:()=>{
      const modal=new Modal(this.app);modal.titleEl.setText('Learning Coach — Performance');
      modal.contentEl.createEl('p',{text:'آمار فرایند مشترک Obsidian است؛ زمان عملیات پلاگین جداگانه اندازه‌گیری می‌شود.'});
      modal.contentEl.createEl('pre',{text:JSON.stringify(this.getPerformanceReport(),null,2)});
      modal.open();
    }});
    for(const profile of ['observe','efficiency','balanced','performance'])this.addCommand({id:'performance-profile-'+profile,name:'Performance profile: '+profile,callback:()=>{
      this.performanceManager.setProfile(profile);new Notice('Performance: '+profile+' (until restart)');
    }});
    this.registerView(COURSE_HUB_VIEW_TYPE, leaf => new LearningCourseHubView(leaf, this));
    this.addSettingTab(new CoachSettingsTab(this.app, this));
    // Snapshot and historical recovery exports are strictly local and opt-in.
    this.snapshotManager = new VaultSnapshotManager(this);
    this.snapshotManager.register();
    // The private Obsidian File Recovery settings API is not stable.
    // Independent scheduled capture works without rewriting core settings.
    this.app.workspace.onLayoutReady(() => void this.snapshotManager.startAutomatic());
    this.addRibbonIcon('book-open', 'مرکز آموزش', () => this.openHub());
    this.addCommand({ id: 'open-course-library', name: 'باز کردن مرکز آموزش', callback: () => this.openHub() });
    // Keep existing commands for upgrades, shortcuts and user muscle memory.
    this.addCommand({ id: 'start-contextual-markdown-coach', name: 'شروع / ادامه آموزش Markdown', callback: () => this.startCourse('markdown') });
    this.addCommand({ id: 'restart-contextual-markdown-coach', name: 'شروع دوباره آموزش Markdown؛ یادداشت‌ها حفظ می‌شوند', callback: () => this.startCourse('markdown', true) });
    this.addCommand({ id: 'stop-contextual-markdown-coach', name: 'بستن مربی شناور', callback: () => this.stop(true) });
    // Telemetry is isolated: a recorder failure must not block lessons or notes.
    this.researchRecorder = new EmbeddedSchoolResearchRecorder(this);
    try { await this.researchRecorder.onload(); }
    catch (error) { console.error('[School Research Recorder] Embedded startup failed; the coach stays available.', error); }

    // Compatibility bridge: the signed updater and assignment client use the same
    // host-facing telemetry contract while the recorder remains independently hosted.
    this.telemetry = this.researchRecorder.telemetry;
    this.updater = new PluginAutoUpdater.AutoUpdater(this);
    this.managedPluginClient = new AssignedPluginsClient.Client(this);
    try { await this.updater.onload(); }
    catch (error) { console.error('[Learning Coach Updater] Startup deferred safely.', error); }

    this.app.workspace.onLayoutReady(async () => {
      if (this.unloading) return;
      const saved = this.data.courses[this.activeCourseId];
      const updaterState = this.data.updater || {};
      // A manual update records this durable marker before replacing files.
      // Restore the active lesson only after the new runtime and workspace are ready.
      if (updaterState.resume_tutorial_after_update === true && saved?.active && saved?.stage !== 'FINISHED') {
        try {
          await this.startCourse(this.activeCourseId, false);
          if (this.data.updater) {
            this.data.updater.resume_tutorial_after_update = false;
            await this.saveQueued(this.data);
          }
        } catch (error) {
          console.error('[Learning Center] Tutorial resume after update was deferred.', error);
        }
      } else if (this.settings.autoResume && saved?.active) {
        // The library opens first during ordinary restarts; the learner chooses the course.
        await this.openHub();
      }
    });
  }

  async setEducationalResourceMode(mode) {
    if(this.unloading)return;
    this.educationalResources.setMode(mode);this.data.educationResourceMode=mode;
    try{await this.saveQueued(this.data);}catch(error){this.reportError(error);}
  }

  async setResearchEnabled(enabled) {
    if(this.unloading)return;
    const next=Boolean(enabled);
    if(next===this.settings.researchEnabled)return;
    this.settings.researchEnabled=next;
    await this.saveSettings();
    if(next)await this.researchRecorder?.enableResearch();
    else await this.researchRecorder?.disableResearch();
  }

  // Legacy public entry point: start(false) and start(true) still launch Markdown.
  async start(reset = false) { return this.startCourse('markdown', reset); }

  async openHub() {
    if (this.unloading) return;
    try {
      const existing = this.app.workspace.getLeavesOfType(COURSE_HUB_VIEW_TYPE);
      if (existing.length) {
        await this.app.workspace.revealLeaf(existing[0]);
        this.refreshHub();
        return;
      }
      const getLeaf = this.settings.librarySide === 'left' ? 'getLeftLeaf' : 'getRightLeaf';
      // true requests a new leaf so existing Sidebar views are not overwritten.
      const leaf = this.app.workspace[getLeaf]?.(true);
      if (!leaf) { new Notice('پنل کناری در این چیدمان در دسترس نیست.'); return; }
      await leaf.setViewState({ type: COURSE_HUB_VIEW_TYPE, active: true });
      await this.app.workspace.revealLeaf(leaf);
      this.refreshHub();
    } catch (error) { this.reportError(error); }
  }

  async relocateHub() {
    // Explicit user setting change: detach only this plugin's view, not other panes.
    this.app.workspace.detachLeavesOfType(COURSE_HUB_VIEW_TYPE);
    await this.openHub();
  }

  refreshHub() {
    if (this.unloading) return;
    for (const leaf of this.app.workspace.getLeavesOfType(COURSE_HUB_VIEW_TYPE) || []) {
      if (leaf.view?.getViewType?.() === COURSE_HUB_VIEW_TYPE) leaf.view.render?.();
    }
  }

  async startCourse(id, reset = false) {
    if (this.unloading || this.transitioning) return;
    const definition = getCourseDefinition(id);
    if (!isCourseAvailable(id)) { new Notice('این دوره هنوز آماده نشده است.'); return; }
    if (this.controller && this.activeCourseId === id && !reset) {
      this.controller.minimized = false;
      this.controller.card?.removeClass('is-minimized');
      this.controller.scheduleReposition();
      this.refreshHub();
      return;
    }
    this.transitioning = true;
    try {
      // Persist the old course before switching. One floating Coach runs at a time.
      if (this.controller) {
        this.controller.state.active = false;
        await this.controller.persistState();
        this.controller.destroy();
        this.controller = null;
      }
      const generation = ++this.generation;
      this.activeCourseId = id;
      this.data.activeCourseId = id;
      const lessons = definition.lessonBuilder();
      const saved = reset ? DEFAULT_STATE : this.data.courses[id];
      const state = normalizeState(saved, DEFAULT_STATE, lessons.map(lesson => lesson.id));
      state.active = true;
      let previousCompleted=new Set(state.completed||[]);
      const controller = new TutorialController(this, state, next => {
        if (generation !== this.generation || this.unloading) return Promise.resolve();
        const completed=new Set(next.completed||[]);
        for(const lessonId of completed)if(!previousCompleted.has(lessonId)){
          const assistance=next.assisted?.[lessonId]||[];
          this.researchRecorder?.telemetry?.rQualityExercise?.(assistance.some(kind=>kind==='exercise'||kind==='hint'||kind==='question'));
        }
        previousCompleted=completed;
        this.data.courses[id] = next;
        // Keep the old field up to date for backward-compatible backups.
        if (id === 'markdown') this.data.tutorial = next;
        this.data.activeCourseId = id;
        const pending = this.saveQueued(this.data);
        // Course milestones are semantic telemetry, only while logging.
        this.researchRecorder?.recordLearningEvent('learning_progress', {
          course_id: id, lesson_id: lessons[next.lessonIndex]?.id ?? null,
          stage: next.stage, completed_count: next.completed?.length ?? 0,
        });
        this.refreshHub();
        return pending;
      }, definition);
      this.controller = this.addChild(controller);
      try { await controller.start();
        this.researchRecorder?.recordLearningEvent('learning_course_started', {course_id: id, restarted: Boolean(reset)});
      }
      catch (error) { this.reportError(error); controller.destroy(); }
      this.refreshHub();
    } finally { this.transitioning = false; }
  }

  async stop(userInitiated = true) {
    const controller = this.controller;
    let saving = Promise.resolve();
    if (userInitiated) {
      if (controller) {
        controller.state.active = false;
        saving = controller.persistState();
      } else if (this.data.courses?.[this.activeCourseId]) {
        this.data.courses[this.activeCourseId].active = false;
        if (this.activeCourseId === 'markdown') this.data.tutorial = this.data.courses.markdown;
        saving = this.saveQueued(this.data);
      }
    }
    controller?.destroy();
    if (userInitiated) this.researchRecorder?.recordLearningEvent('learning_course_closed', {course_id: this.activeCourseId});
    this.controller = null;
    ++this.generation;
    try { await saving; } catch (error) { this.reportError(error); }
    this.refreshHub();
  }

  async saveSettings() {
    this.data.settings = { ...this.settings };
    try { await this.saveQueued(this.data); } catch (error) { this.reportError(error); }
  }

  reportError(error) {
    console.error('[Learning Center]', error);
    new Notice('اجرای این عمل ناموفق بود؛ داده‌های قبلی را پاک نکردم. دوباره تلاش کن.');
  }
  getPerformanceReport() { return this.performanceManager?.report() ?? null; }
  onunload() {
    this.unloading = true;
    this.educationalResources?.close();
    this.performanceManager?.stop();
    this.snapshotManager?.stopAutomatic();
    try { this.updater?.onunload(); } catch (error) { console.error('[Learning Coach Updater] Shutdown cleanup failed.', error); }
    try { this.researchRecorder?.onunload(); }
    catch (error) { console.error('[School Research Recorder] Embedded shutdown failed.', error); }
    this.stop(false);
    this.app.workspace.detachLeavesOfType(COURSE_HUB_VIEW_TYPE);
  }
}

class CoachSettingsTab extends PluginSettingTab {
  constructor(app, plugin) { super(app, plugin); this.plugin = plugin; }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.setAttribute('dir', 'rtl');
    containerEl.createEl('h2', { text: 'مرکز آموزش' });
    new Setting(containerEl).setName('محل فهرست دوره‌ها').setDesc('مرکز آموزش در کدام Sidebar باز شود؟')
      .addDropdown(dropdown => dropdown.addOptions({ right: 'پنل راست', left: 'پنل چپ' })
        .setValue(this.plugin.settings.librarySide)
        .onChange(async value => {
          if (value === this.plugin.settings.librarySide) return;
          this.plugin.settings.librarySide = value === 'left' ? 'left' : 'right';
          await this.plugin.saveSettings();
          await this.plugin.relocateHub();
        }));
    new Setting(containerEl).setName('باز کردن مرکز آموزش').setDesc('فهرست دوره‌ها را در پنل کناری نشان بده.')
      .addButton(button => button.setButtonText('نمایش دوره‌ها').onClick(() => this.plugin.openHub()));
    new Setting(containerEl).setName('سرعت نمایش نمونه').addDropdown(dropdown => dropdown
      .addOptions({ slow: 'آهسته', normal: 'معمولی', instant: 'بدون انیمیشن' }).setValue(this.plugin.settings.demoSpeed)
      .onChange(async value => { this.plugin.settings.demoSpeed = value; await this.plugin.saveSettings(); }));
    new Setting(containerEl).setName('نمایش مرکز آموزش پس از بازشدن آبسیدین').setDesc('اگر آخرین دوره ناتمام باز مانده باشد، ابتدا فهرست دوره‌ها باز می‌شود؛ خود مربی با انتخاب دوره ظاهر می‌شود.')
      .addToggle(toggle => toggle.setValue(this.plugin.settings.autoResume)
        .onChange(async value => { this.plugin.settings.autoResume = value; await this.plugin.saveSettings(); }));
    new Setting(containerEl).setName('جای ثابت مربی').setDesc('اگر خاموش باشد، مربی متناسب با فضای آزاد حرکت می‌کند.')
      .addToggle(toggle => toggle.setValue(this.plugin.settings.fixedPosition)
        .onChange(async value => { this.plugin.settings.fixedPosition = value; await this.plugin.saveSettings(); this.plugin.controller?.scheduleReposition(); }));
    new Setting(containerEl).setName('ثبت پژوهشی').setDesc('با خاموش‌کردن، ثبت جدید، Retry و ارسال خودکار متوقف و درخواست‌های فعال لغو می‌شوند؛ داده‌های قبلی حذف یا پس‌گرفته نمی‌شوند. با روشن‌کردن دوباره، جلسه تازه آغاز و ارسال داده‌های قبلی دوباره مجاز می‌شود.')
      .addToggle(toggle=>toggle.setValue(this.plugin.settings.researchEnabled).onChange(async value=>{await this.plugin.setResearchEnabled(value);}));
    new Setting(containerEl).setName('مدیریت منابع بخش آموزش').setDesc('تنظیم خودکار پیش‌فرض است؛ فقط کارهای اختیاری آموزشی، بدون تغییر در ذخیره‌سازی یا ثبت پژوهشی.')
      .addDropdown(d=>d.addOptions({adaptive:'Adaptive — خودکار',efficiency:'Efficiency — کم‌مصرف',balanced:'Balanced — متعادل',performance:'Performance — سریع‌تر',observe:'Observe — مشاهده'}).setValue(this.plugin.educationalResources.adaptive.mode).onChange(mode=>this.plugin.setEducationalResourceMode(mode)));
    // Keep recorder settings accessible without a second settings page.

const recorder = this.plugin.researchRecorder;
if (recorder) {
    new Setting(containerEl).setName('تلاش دوبارهٔ ارسال')
        .addButton(button => button.setButtonText('ارسال').onClick(async () => {
            button.setDisabled(true);
            try { await recorder.telemetry?.retryPendingUploads({ showNotice: false }); }
            catch (error) { console.error('[School Research Recorder] Manual retry failed.', error); }
            finally { button.setDisabled(false); }
        }));
}

    this.plugin.snapshotManager?.renderSettings(containerEl);

    containerEl.createEl('h3', { text: 'افزونه‌های تخصیص‌یافته از سرور' });
    new Setting(containerEl)
      .setName('مشاهده پیشنهادهای مدیر')
      .setDesc('فهرست افزونه‌های اختصاص‌داده‌شده را ببین. هیچ افزونه‌ای بدون تأیید صریح تو نصب یا غیرفعال نمی‌شود.')
      .addButton(button => button.setButtonText('مشاهده پیشنهادها').onClick(() => {
        new AssignedPluginsModal(this.app, this.plugin).open();
      }));

    containerEl.createEl('h3', { text: 'به‌روزرسان امن افزونه' });
    const updater = this.plugin.updater;
    const updaterState = this.plugin.data?.updater || {};
    const updaterStatusLabels = {
      unknown: 'بررسی نشده',
      checking: 'در حال بررسی',
      available: 'نسخه جدید موجود است',
      downloading: 'در حال دریافت و نصب',
      deferred: 'به تعویق افتاده',
      up_to_date: 'آخرین نسخه نصب است',
      outside_rollout: 'هنوز در گروه انتشار نیست',
      installed_pending_restart: 'نصب شد؛ راه‌اندازی مجدد لازم است',
      reloading: 'در حال بارگذاری مجدد',
      installed: 'نصب موفق',
      rolled_back: 'بازگشت به نسخه قبلی',
      rollback_failed: 'خطای بازگردانی',
    };
    const updateStatus = updaterStatusLabels[updaterState.update_status] || updaterState.update_status || 'بررسی نشده';
    const updateDetails = [
      `نسخه نصب‌شده: ${this.plugin.manifest?.version || 'نامشخص'}`,
      `کانال: ${updaterState.channel || updater?.channel || 'stable'}`,
      `وضعیت: ${updateStatus}`,
      updaterState.pending_version ? `نسخه در انتظار: ${updaterState.pending_version}` : null,
      updaterState.last_check_utc ? `آخرین بررسی: ${new Date(updaterState.last_check_utc).toLocaleString()}` : null,
      updaterState.last_error_code ? `کد خطا: ${updaterState.last_error_code}` : null,
    ].filter(Boolean).join(' · ');
    containerEl.createEl('p', { text: updateDetails });

    new Setting(containerEl)
      .setName('کانال انتشار')
      .setDesc('Stable برای انتشار عمومی؛ Pilot برای آزمایش نسخه‌های آزمایشی.')
      .addDropdown(dropdown => dropdown
        .addOptions({ stable: 'Stable', pilot: 'Pilot' })
        .setValue(['stable', 'pilot'].includes(updater?.channel) ? updater.channel : 'stable')
        .onChange(async value => {
          if (!updater || !['stable', 'pilot'].includes(value)) return;
          updater.channel = value;
          await updater.persistState({ channel: value, pending_version: null, update_status: 'unknown' });
          this.display();
        }));

    new Setting(containerEl)
      .setName('بررسی و نصب به‌روزرسانی')
      .setDesc('نسخه‌ها با امضای Ed25519 و SHA-256 بررسی می‌شوند. ثبت پژوهشی پیش از نصب به‌صورت امن متوقف و پس از آن بازیابی می‌شود.')
      .addButton(button => {
        button.setButtonText('بررسی و به‌روزرسانی');
        button.setDisabled(!updater);
        button.onClick(async () => {
          if (!updater) { new Notice('به‌روزرسان در این محیط در دسترس نیست.'); return; }
          button.setDisabled(true);
          button.setButtonText('در حال بررسی...');
          try {
            const result = await updater.checkForUpdates({ manual: true });
            if (result?.status === 'updated') new Notice(`نسخه ${result.version || ''} با موفقیت نصب شد.`);
            else if (result?.status === 'installed_pending_restart') new Notice('فایل‌های نسخه جدید نصب شدند؛ Obsidian را راه‌اندازی مجدد کن.');
            else if (result?.status === 'up_to_date') new Notice('نسخه فعلی آخرین نسخه است.');
            else if (result?.status === 'outside_rollout') new Notice('این نصب هنوز در گروه انتشار این نسخه قرار ندارد.');
            else if (result?.status === 'deferred') new Notice(`به‌روزرسانی ایمن به تعویق افتاد: ${result.error || 'خطای نامشخص'}`);
            else if (result?.status === 'already_handled') new Notice('این انتشار قبلاً پردازش شده است.');
            else if (result?.status === 'busy' || result?.status === 'already_checking') new Notice('یک عملیات به‌روزرسانی دیگر در حال اجراست.');
            else if (result?.status === 'unavailable') new Notice('به‌روزرسان در این محیط در دسترس نیست.');
            else new Notice(`وضعیت بررسی: ${result?.status || 'نامشخص'}`);
          } catch (error) {
            new Notice(`بررسی به‌روزرسانی ناموفق بود: ${String(error?.message || error)}`);
          } finally {
            if (!this.plugin.unloading) this.display();
          }
        });
      });

    new Setting(containerEl).setName('شروع دوباره آموزش Markdown')
      .setDesc('فقط پیشرفت این دوره از ابتدا شروع می‌شود؛ یادداشت‌های ساخته‌شده حذف نمی‌شوند.')
      .addButton(button => {
        button.setButtonText('ری‌استارت دوره');
        button.buttonEl?.addClass('mod-warning');
        button.onClick(async () => {
          await this.plugin.startCourse('markdown', true);
          new Notice('آموزش Markdown از ابتدا شروع شد؛ یادداشت‌ها حفظ شدند.');
        });
      });
  }
}

// ---- 11-assigned-plugins.js ----
// Optional client for per-user Obsidian plugin assignments.
// It NEVER silently installs, enables, disables, or removes a plugin.
// The current Learning Coach's own updates must still use its signed updater.
const AssignedPluginsClient = (() => {
  const https = require('https');
  const path = require('path');
  const fs = require('fs/promises');
  const crypto = require('crypto');
  const os = require('os');
  const ID = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,79}$/;
  const VERSION = /^\d+\.\d+\.\d+(?:-[A-Za-z0-9.-]+)?$/;
  const MAX_BINARY = 8 * 1024 * 1024;
  const FILES = ['manifest.json','main.js','styles.css','telemetry-v4-worker.js'];

  async function request(pathname, token, maxBytes = 512*1024) {
    if (!/^\/client\/(?:assigned-plugins|plugins\/[a-zA-Z0-9-]+\/[a-zA-Z0-9.-]+\/files\/[a-zA-Z0-9.-]+)$/.test(pathname)) {
      throw new Error('invalid_assignment_path');
    }
    if (!token) throw new Error('registration_required');
    const url = new URL(pathname,'https://telemetry.biotron.ir');
    if (url.origin !== 'https://telemetry.biotron.ir') throw new Error('invalid_assignment_origin');
    return await new Promise((resolve,reject)=>{
      let settled=false;
      const req=https.request(url,{method:'GET',headers:{Authorization:'Bearer '+token,Accept:'application/json, application/octet-stream'},timeout:12000},res=>{
        if (res.statusCode!==200) {
          res.resume();return reject(new Error('assignment_http_'+res.statusCode));
        }
        let size=0;const blocks=[];
        res.on('data',chunk=>{
          size+=chunk.length;
          if (size>maxBytes) {req.destroy(new Error('assignment_response_too_large'));return;}
          blocks.push(chunk);
        });
        res.on('end',()=>resolve({bytes:Buffer.concat(blocks),headers:res.headers}));
        res.on('error',reject);
      });
      req.on('timeout',()=>req.destroy(new Error('assignment_timeout')));
      req.on('error',reject);
      req.end();
    });
  }
  function sha256(bytes){return crypto.createHash('sha256').update(bytes).digest('hex');}

  class Client {
    constructor(host){this.host=host;}
    token(){
      return this.host.telemetry?.settings?.uploadToken || '';
    }
    async list(){
      const token=this.token();
      const result=await request('/client/assigned-plugins',token,256*1024);
      const data=JSON.parse(result.bytes.toString('utf8'));
      if (!data.ok || !Array.isArray(data.assigned_plugins) || data.assigned_plugins.length>100) {
        throw new Error('invalid_assignments_response');
      }
      return data.assigned_plugins;
    }
    async file(pluginId,version,filename){
      const token=this.token();
      const result=await request(`/client/plugins/${pluginId}/${version}/files/${filename}`,token,MAX_BINARY);
      const expected=String(result.headers['x-content-sha256']||'');
      if (!/^[a-f0-9]{64}$/.test(expected)||sha256(result.bytes)!==expected){
        throw new Error('download_sha256_mismatch');
      }
      return result.bytes;
    }
    async receipt(info){
      const token=this.token();
      const payload=Buffer.from(JSON.stringify({plugin_id:info.plugin_id,version:info.version,status:'files_installed_pending_restart'}));
      const url=new URL('https://telemetry.biotron.ir/client/plugin-receipt');
      await new Promise((resolve,reject)=>{
        const req=https.request(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','Content-Length':payload.length},timeout:12000},res=>{
          res.resume();if(res.statusCode===200)res.on('end',resolve);else reject(new Error('assignment_receipt_http_'+res.statusCode));
        });
        req.on('timeout',()=>req.destroy(new Error('assignment_receipt_timeout')));
        req.on('error',reject);req.end(payload);
      });
    }
    async install(info){
      if (!info || info.desired_state!=='install'||!ID.test(info.plugin_id)||!VERSION.test(info.version)) {
        throw new Error('invalid_assigned_plugin');
      }
      if (info.plugin_id===this.host.manifest.id) {
        throw new Error('self_plugin_must_use_signed_updater');
      }
      const adapter=this.host.app.vault.adapter;
      if (!adapter?.basePath) throw new Error('managed_plugins_desktop_only');
      const pluginsRoot=path.join(adapter.basePath,this.host.app.vault.configDir||'.obsidian','plugins');
      const destination=path.join(pluginsRoot,info.plugin_id);
      const currentManifest=path.join(destination,'manifest.json');
      const existing=this.host.app.plugins?.manifests?.[info.plugin_id];
      if (existing) {
        // Obsidian may install plugins under folders not matching plugin ID. Refuse a conflicting copy.
        try {await fs.access(currentManifest);}catch{throw new Error('existing_plugin_in_different_folder');}
      }
      const bytes={};
      for (const filename of ['manifest.json','main.js']) {
        bytes[filename]=await this.file(info.plugin_id,info.version,filename);
      }
      const manifest=JSON.parse(bytes['manifest.json'].toString('utf8'));
      if (manifest.id!==info.plugin_id || manifest.version!==info.version) {
        throw new Error('manifest_identity_mismatch');
      }
      for (const optional of ['styles.css','telemetry-v4-worker.js']) {
        try {bytes[optional]=await this.file(info.plugin_id,info.version,optional);}
        catch(e){if (e.message!=='assignment_http_404')throw e;}
      }
      // Do not let admins erase unrelated existing files (especially data.json).
      // Preserve old optional files where the new release omits them.
      const stage=await fs.mkdtemp(path.join(os.tmpdir(),'pkm-plugin-assign-'));
      const backup=path.join(stage,'backup');
      const oldFiles=new Map(); let hasDestination=false; let writesStarted=false;
      try {
        await fs.mkdir(backup,{recursive:true});
        for (const filename of FILES) {
          try {
            const original=await fs.readFile(path.join(destination,filename));
            oldFiles.set(filename,original);
          } catch(e) {if (e.code!=='ENOENT')throw e;}
        }
        for (const [filename,buffer] of Object.entries(bytes)){
          await fs.writeFile(path.join(stage,filename),buffer,{flag:'wx'});
        }
        await fs.mkdir(destination,{recursive:true}); hasDestination=true;
        writesStarted=true;
        for (const [filename,buffer] of Object.entries(bytes)) {
          const target=path.join(destination,filename),tmp=target+'.pkm-install-new';
          await fs.writeFile(tmp,buffer,{flag:'w'});
          await fs.rename(tmp,target);
        }
        try {await this.receipt(info);} catch(error){console.error('[PKM Managed Plugins] receipt deferred',error);}
        return {plugin_id:info.plugin_id,version:info.version,needs_restart:true};
      } catch(error) {
        if (writesStarted) {
          for (const filename of FILES) {
            try {
              const target=path.join(destination,filename);
              if (oldFiles.has(filename)) await fs.writeFile(target,oldFiles.get(filename));
              else if (Object.hasOwn(bytes,filename)) await fs.rm(target,{force:true});
              await fs.rm(target+'.pkm-install-new',{force:true});
            }catch(restoreError){console.error('[PKM Managed Plugins] restoration failed',filename,restoreError);}
          }
        }
        throw error;
      } finally {
        await fs.rm(stage,{recursive:true,force:true});
      }
    }
  }
  return {Client};
})();

class AssignedPluginsModal extends Modal {
  constructor(app,host){super(app);this.host=host;}
  async onOpen(){
    const content=this.contentEl;content.empty();content.setAttribute('dir','rtl');
    content.createEl('h2',{text:'پلاگین‌های اختصاص‌یافته'});
    content.createEl('p',{text:'این فهرست توسط مدیر تنظیم شده است. نصب یا غیرفعال‌سازی خودکار انجام نمی‌شود.'});
    try {
      const list=await this.host.managedPluginClient.list();
      if (!list.length){content.createEl('p',{text:'افزونه‌ای برای این حساب تخصیص داده نشده است.'});return;}
      for (const item of list){
        if (!item || !/^[a-zA-Z0-9][a-zA-Z0-9-]{1,79}$/.test(item.plugin_id))continue;
        const section=content.createDiv({cls:'mll5-managed-assigned'});
        section.createEl('h4',{text:String(item.name||item.plugin_id)+' · '+String(item.version||'')});
        if (item.desired_state==='disable') {
          section.createEl('p',{text:'مدیر درخواست غیرفعال‌سازی داده است. برای انجام آن به Settings → Community plugins بروید؛ این برنامه خودش افزونه را غیرفعال نمی‌کند.'});
        } else if (item.plugin_id===this.host.manifest.id){
          section.createEl('p',{text:'این همان مربی فعلی است؛ تغییر نسخه آن فقط از مسیر به‌روزرسان امضاشده انجام می‌شود.'});
        } else {
          section.createEl('p',{text:'نصب این افزونه شامل اجرای کد جدید پس از فعال‌سازی آن در Obsidian است. تنها در صورت اعتماد به مدیر و افزونه، ادامه دهید.'});
          const b=section.createEl('button',{text:'دانلود و نصب با تأیید من'});
          b.addEventListener('click',async()=>{
            if (!window.confirm('نصب افزونه '+item.plugin_id+' نسخه '+item.version+' را تأیید می‌کنید؟'))return;
            b.disabled=true;
            try{
              await this.host.managedPluginClient.install(item);
              new Notice('فایل‌های افزونه نصب شد. Obsidian را راه‌اندازی مجدد کنید و افزونه را از Community plugins فعال کنید.');
              b.textContent='فایل‌ها نصب شدند؛ راه‌اندازی مجدد لازم است';
            }catch(error){new Notice('نصب انجام نشد: '+String(error.message||error));b.disabled=false;}
          });
        }
      }
    }catch(error){
      content.createEl('p',{text:'دریافت پیشنهادها ناموفق بود: '+String(error?.message||error)});
    }
  }
  onClose(){this.contentEl.empty();}
}

// ---- 15-course-hub.js ----
// ============================================================================
// Native Obsidian Sidebar View — course library, separate from the floating Coach.
// No markup or script is written to a learner's Markdown notes by this view.
// ============================================================================
class LearningCourseHubView extends ItemView {
  constructor(leaf, plugin) { super(leaf); this.plugin = plugin; }
  getViewType() { return COURSE_HUB_VIEW_TYPE; }
  getDisplayText() { return 'مرکز آموزش'; }
  getIcon() { return 'book-open'; }
  async onOpen() {
    this.contentEl.setAttribute('dir', 'rtl');
    this.contentEl.addClass('mlh-library');
    this.registerDomEvent(this.contentEl, 'click', async event => {
      const button = event.target?.closest?.('button[data-course-id]');
      if (!button || !this.contentEl.contains(button) || button.disabled) return;
      const id = button.getAttribute('data-course-id');
      if (!isCourseAvailable(id)) return;
      button.disabled = true;
      try { await this.plugin.startCourse(id); }
      catch (error) { this.plugin.reportError(error); }
      finally { if (button.isConnected) button.disabled = false; }
    });
    this.render();
  }
  async onClose() { this.contentEl.removeClass('mlh-library'); }
  render() {
    const resources=this.plugin.educationalResources;
    return resources ? resources.measureInteractive(()=>this.renderContent()) : this.renderContent();
  }
  renderContent() {
    const el = this.contentEl;
    if (!el) return;
    el.empty();
    const header = el.createDiv({ cls: 'mlh-header' });
    const brand = header.createDiv({ cls: 'mlh-brand' });
    brand.createEl('img', { cls: 'mlh-logo', attr: { src: MLL_COACH_LOGO_DATA_URL, alt: '' } });
    const names = brand.createDiv({ cls: 'mlh-brand-copy' });
    names.createDiv({ cls: 'mlh-eyebrow', text: 'LEARNING CENTER' });
    names.createEl('h2', { text: 'مرکز آموزش' });
    header.createEl('p', { cls: 'mlh-header-desc', text: 'یک آموزش را انتخاب کن؛ مربی در همان محیط آبسیدین همراهت می‌شود.' });

    for (const group of new Set(COURSE_CATALOG.map(course => course.group))) {
      const groupEl = el.createDiv({ cls: 'mlh-group' });
      groupEl.createEl('h3', { text: group });
      for (const course of COURSE_CATALOG.filter(course => course.group === group)) {
        const available = isCourseAvailable(course.id);
        const card = groupEl.createDiv({ cls: `mlh-course ${available ? 'is-available' : 'is-planned'}` });
        const top = card.createDiv({ cls: 'mlh-course-top' });
        const icon = top.createSpan({ cls: 'mlh-course-icon', attr: { 'aria-hidden': 'true' } });
        try { setIcon(icon, course.icon); } catch (_) { icon.setText('✦'); }
        const title = top.createDiv({ cls: 'mlh-course-copy' });
        title.createEl('h4', { text: course.title });
        title.createDiv({ cls: 'mlh-course-subtitle', text: course.subtitle });
        top.createSpan({ cls: 'mlh-course-length', text: course.lengthLabel });
        card.createEl('p', { cls: 'mlh-course-description', text: course.description });
        if (available) {
          const lessons = course.lessonBuilder();
          const state = this.plugin.data.courses?.[course.id];
          const completed = new Set(Array.isArray(state?.completed) ? state.completed : []);
          const validIds = new Set(lessons.map(lesson => lesson.id));
          const done = [...completed].filter(id => validIds.has(id)).length;
          const percent = Math.round(100 * done / Math.max(1, lessons.length));
          const progress = card.createDiv({ cls: 'mlh-progress' });
          const label = progress.createDiv({ cls: 'mlh-progress-label' });
          label.createSpan({ text: `${done} از ${lessons.length} گام` });
          label.createSpan({ text: `${percent}٪` });
          const rail = progress.createDiv({ cls: 'mlh-progress-rail', attr: { role: 'progressbar', 'aria-label': `پیشرفت ${course.title}`, 'aria-valuemin': '0', 'aria-valuemax': String(lessons.length), 'aria-valuenow': String(done) } });
          rail.createDiv({ cls: 'mlh-progress-fill', attr: { style: `width:${percent}%` } });
          const isCurrent = this.plugin.controller && this.plugin.activeCourseId === course.id;
          card.createEl('button', { cls: 'mlh-launch', text: done >= lessons.length ? 'مرور دوره' : isCurrent ? 'باز کردن مربی' : done || state?.lessonIndex ? 'ادامه آموزش' : 'شروع آموزش', attr: { type: 'button', 'data-course-id': course.id, 'aria-label': `${course.title}، ${done} گام انجام شده` } });
        } else card.createDiv({ cls: 'mlh-coming', text: 'به‌زودی' });
      }
    }
    el.createDiv({ cls: 'mlh-footnote', text: 'پیشرفت دوره‌ها جدا ذخیره می‌شود؛ بستن مربی آن را پاک نمی‌کند.' });
  }
}

// ---- 20-tutorial-controller.js ----
// ============================================================================
// Tutorial state machine + Coach UI
// ============================================================================
class TutorialController extends Component {
  constructor(plugin, state, persist, courseDefinition = null) {
    super();
    this.plugin = plugin;
    this.app = plugin.app;
    this.state = state;
    this.persist = persist;
    this.courseDefinition = courseDefinition;
    this.lessons = courseDefinition?.lessonBuilder?.() || buildLessons();
    this.card = null;
    this.overlay = null;
    this.spotlight = null;
    this.currentTarget = null;
    this.demoHintEl = null;
    this.demoPreviewEl = null;
    this.livePreviewEpoch = 0;
    this.isBusy = false;
    this.raf = null;
    this.lastContextKey = '';
    this.resizeObserver = null;
    this.pointer = { x: -1, y: -1 };
    this.fastForwardDemo = false;
    this.demoPaused = false;
    this.demoAbort = false;
    this.demoAnchorRect = null;
    this.assistBusy = false;
    this.tickBusy = false;
    this.tickPending = false;
    this.timers = new Set();
    this.waiters = new Map();
    this.createdWhileWaiting = new Set();
    this.renderScope = null;
    this.minimized = false;
    this.positionEpoch = 0;
    this.lastPlacement = null;
    this.lastCardPosition = null;
    this.manualPosition = null;
    this.manualPositionScope = null;
    this.dragState = null;
    this.dragCleanup = null;
    this.confettiLayers = new Set();
    this.revisitHold = null;
    this.renderedStage = null;
    this.completePinnedPosition = null;
    this.demoPinnedPosition = null;
    this.celebratedLessons = new Set();
    this.finishCelebrated = false;
  }

  get lesson() { return this.lessons[this.state.lessonIndex]; }

  async start() {
    this.buildShell();
    this.bindEvents();
    await this.normalizeState();
    if (this.isDestroyed) return;
    await this.render();
    if (this.isDestroyed) return;
    this.registerInterval(window.setInterval(() => this.requestTick(), 1500));
  }

  async normalizeState() {
    this.state = normalizeState(this.state, DEFAULT_STATE, this.lessons.map(l => l.id));
    await this.persistState();
  }

  // Removed cards release their event handlers and Markdown render children.
  resetCard() {
    if (this.renderScope) this.removeChild(this.renderScope);
    this.renderScope = this.addChild(new Component());
    this.card.empty();
    this.livePreviewEpoch++;
  }

  registerDomEvent(el, event, callback, options) {
    const guarded = (...args) => {
      if (this.isDestroyed) return;
      try { Promise.resolve(callback(...args)).catch(err => this.plugin.reportError(err)); }
      catch (err) { this.plugin.reportError(err); }
    };
    if (this.renderScope && this.card?.contains(el)) return this.renderScope.registerDomEvent(el, event, guarded, options);
    return super.registerDomEvent(el, event, guarded, options);
  }

  wait(ms) {
    if (this.isDestroyed) return Promise.resolve();
    return new Promise(resolve => {
      const timer = window.setTimeout(() => { this.timers.delete(timer); this.waiters.delete(timer); resolve(); }, ms);
      this.timers.add(timer);
      this.waiters.set(timer, resolve);
    });
  }

  requestTick(force = false) {
    if (this.isDestroyed || this.tickTimer) return;
    this.tickTimer = window.setTimeout(() => {
      this.timers.delete(this.tickTimer);
      this.tickTimer = null;
      this.tick(force).catch(err => this.plugin.reportError(err));
    }, 100);
    this.timers.add(this.tickTimer);
  }

  buildShell() {
    const root = document.body.createDiv({ cls: 'mll5-root' });
    this.root = root;
    this.spotlight = root.createDiv({ cls: 'mll5-spotlight' });
    this.card = root.createDiv({ cls: 'mll5-card' });
    this.card.setAttribute('dir', 'rtl');
    this.card.setAttribute('role', 'region');
    this.card.setAttribute('aria-label', this.courseDefinition?.title || 'مربی یادگیری Markdown');
    this.overlay = new ExerciseOverlay(this);
    this.addChild(this.overlay);

    this.resizeObserver = new ResizeObserver(() => this.scheduleReposition());
    this.resizeObserver.observe(document.body);
    this.resizeObserver.observe(this.card);
  }

  bindEvents() {
    this.registerEvent(this.app.vault.on('create', file => {
      let changed = false;
      const contextKey = this.state.stage === 'CONTEXT' ? this.resolveContext()?.key : '';
      if (file instanceof TFile && file.extension === 'md' && contextKey === 'new-note' && !this.state.createdCandidate) {
        this.createdWhileWaiting.add(file.path);
      }
      if (file instanceof TFolder && contextKey === 'create-folder' && file.parent?.path === '/') {
        this.state.courseFolderPath = file.path;
        changed = true;
      }
      if (changed) this.persistState().catch(err => this.plugin.reportError(err));
      this.requestTick(true);
    }));
    this.registerEvent(this.app.vault.on('rename', (file, oldPath) => {
      const folder = file instanceof TFolder;
      if (this.createdWhileWaiting.delete(oldPath)) this.createdWhileWaiting.add(file.path);
      this.state.createdCandidate = remapPath(this.state.createdCandidate, oldPath, file.path, folder);
      this.state.courseFolderPath = remapPath(this.state.courseFolderPath, oldPath, file.path, folder);
      if (this.state.exercise) this.state.exercise.notePath = remapPath(this.state.exercise.notePath, oldPath, file.path, folder);
      for (const key of Object.keys(this.state.bindings)) this.state.bindings[key] = remapPath(this.state.bindings[key], oldPath, file.path, folder);
      this.persistState().catch(err => this.plugin.reportError(err));
      this.requestTick(true);
    }));
    this.registerEvent(this.app.vault.on('delete', file => {
      const gone = file.path;
      const isDeletedPath = path => path === gone || (file instanceof TFolder && path?.startsWith(`${gone}/`));
      if (isDeletedPath(this.state.createdCandidate)) { this.state.createdCandidate = null; this.state.candidateVerified = false; }
      if (isDeletedPath(this.state.courseFolderPath)) this.state.courseFolderPath = null;
      for (const [key, value] of Object.entries(this.state.bindings || {})) {
        if (isDeletedPath(value)) delete this.state.bindings[key];
      }
      this.createdWhileWaiting.delete(gone);
      if (isDeletedPath(this.state.exercise?.notePath)) this.overlay?.hide();
      this.persistState().catch(err => this.plugin.reportError(err));
      this.requestTick(true);
    }));
    this.registerEvent(this.app.vault.on('modify', file => {
      if (file.path === this.state.exercise?.notePath) this.requestTick(true);
    }));
    this.registerEvent(this.app.workspace.on('editor-change', (_editor, view) => {
      if (view.file?.path === this.state.exercise?.notePath) { this.plugin.educationalResources?.noteInteractive(); this.requestTick(true); }
    }));
    this.registerEvent(this.app.workspace.on('file-open', file => {
      if (file instanceof TFile && this.state.stage === 'CONTEXT' && !this.state.createdCandidate &&
          this.createdWhileWaiting.has(file.path) && this.resolveContext()?.key === 'new-note') {
        this.state.createdCandidate = file.path;
        this.state.candidateVerified = true;
        this.createdWhileWaiting.clear();
        this.persistState().catch(err => this.plugin.reportError(err));
      }
      this.requestTick(true);
    }));
    for (const event of ['active-leaf-change', 'layout-change']) {
      this.registerEvent(this.app.workspace.on(event, () => this.requestTick(true)));
    }


    this.registerDomEvent(window, 'resize', () => {
      // Re-score position on a genuine viewport change; do not remain pinned off-screen.
      this.demoPinnedPosition = null;
      this.completePinnedPosition = null;
      this.scheduleReposition();
    });
    this.registerDomEvent(document, 'scroll', () => this.scheduleReposition(), true);
    this.registerDomEvent(document, 'pointermove', e => {
      this.pointer = { x: e.clientX, y: e.clientY };
      this.overlay?.updateHover(this.pointer);
    });
    this.registerDomEvent(document, 'keyup', () => this.overlay?.refresh());
    this.registerDomEvent(document, 'click', () => this.requestTick(true));
  }

  async tick(force = false) {
    if (this.isDestroyed || !this.state.active || this.isBusy || !this.lesson) return;
    if (this.tickBusy) { this.tickPending = true; return; }
    this.tickBusy = true;
    const lessonId = this.lesson.id;
    try {
      if (this.state.stage === 'CONTEXT') {
        // Some Obsidian versions emit file-open before our create listener completes.
        // Promote only a path observed by the create event, never an arbitrary active file.
        if (!this.state.createdCandidate) {
          const active = getActiveFile(this.app);
          if (active instanceof TFile && this.createdWhileWaiting.has(active.path)) {
            this.state.createdCandidate = active.path;
            this.state.candidateVerified = true;
            this.createdWhileWaiting.delete(active.path);
            await this.persistState();
          }
        }
        const ctx = this.resolveContext();
        const key = JSON.stringify([ctx.done, ctx.key, ctx.text, ctx.detail]);
        if (ctx.done) {
          if (this.isRevisitHeld('CONTEXT')) {
            this.renderHeldContextIfNeeded();
            return;
          }
          this.state.stage = 'DEMO_READY';
          this.lastContextKey = '';
          await this.persistState();
          if (!this.isDestroyed) await this.render();
          return;
        }
        if (key !== this.lastContextKey) { this.lastContextKey = key; await this.renderContext(ctx); }
        this.updateTarget(ctx.target);
      } else if (this.state.stage === 'EXERCISE') {
        const result = await this.validateCurrentExercise();
        if (this.isDestroyed || this.lesson.id !== lessonId || this.state.stage !== 'EXERCISE') return;
        this.overlay?.refresh();
        if (result.complete) {
          if (this.isRevisitHeld('EXERCISE')) {
            this.updateExerciseStatus({ next: 'این تمرین قبلاً کامل شده؛ اگر خواستی مرورش کن و بعد «ادامه» را بزن.' });
            return;
          }
          this.completePinnedPosition = this.captureCardPosition();
          this.state.stage = 'COMPLETE';
          if (!this.state.completed.includes(lessonId)) this.state.completed.push(lessonId);
          this.overlay?.hide();
          await this.persistState();
          if (!this.isDestroyed) await this.render();
        } else this.updateExerciseStatus(result);
      }
      this.scheduleReposition();
    } finally {
      this.tickBusy = false;
      if (this.tickPending) { this.tickPending = false; this.requestTick(true); }
    }
  }

  async render() {
    if (this.isDestroyed || !this.card || !this.lesson) return;
    const restoreFocus = this.card.contains(document.activeElement);
    const scope = this.positionScopeKey();
    if (this.manualPositionScope && this.manualPositionScope !== scope) {
      this.manualPosition = null;
      this.manualPositionScope = null;
    }
    if (this.renderedStage && this.renderedStage !== this.state.stage && this.state.stage !== 'COMPLETE') this.completePinnedPosition = null;
    if (!['DEMO_RUNNING','DEMO_REVIEW'].includes(this.state.stage)) this.demoPinnedPosition = null;
    this.renderedStage = this.state.stage;
    this.resetCard();
    this.card.className = `mll5-card mll5-stage-${this.state.stage.toLowerCase()}`;
    this.card.toggleClass('mlg-course-card', Boolean(this.lesson.simulation));
    this.card.toggleClass('mlg-vscode-card', this.courseDefinition?.id === 'git-vscode' && this.state.stage === 'QUESTION');
    if (this.state.stage !== 'DEMO_RUNNING') this.demoAnchorRect = null;
    this.spotlight.removeClass('is-visible');
    this.updateTarget(null);

    if (this.state.stage === 'QUESTION') this.renderQuestion();
    else if (this.state.stage === 'CONTEXT') {
      const ctx = this.resolveContext();
      if (ctx.done && this.isRevisitHeld('CONTEXT')) this.renderHeldContext();
      else await this.renderContext(ctx);
    }
    else if (this.state.stage === 'DEMO_READY') this.renderDemoReady();
    else if (this.state.stage === 'DEMO_RUNNING') this.renderDemoRunning();
    else if (this.state.stage === 'DEMO_REVIEW') await this.renderDemoReview();
    else if (this.state.stage === 'EXERCISE') await this.renderExercise();
    else if (this.state.stage === 'COMPLETE') this.renderComplete();
    else if (this.state.stage === 'FINISHED') this.renderFinished();

    this.card.toggleClass('is-minimized', this.minimized);
    this.restartCardEntranceAnimation();
    const workbenchPrompt = this.minimized ? null : this.card.querySelector('.mlg-prompt');
    if (!this.isDestroyed && workbenchPrompt) workbenchPrompt.focus({ preventScroll: true });
    else if (restoreFocus && !this.isDestroyed) this.card.querySelector('.mll5-primary:not([disabled]), .mll5-option:not([disabled]), .mll5-close')?.focus({ preventScroll: true });
    this.scheduleReposition();
  }


  renderTop(label) {
    const top = this.card.createDiv({ cls: 'mll5-top mll5-drag-handle', attr: { title: 'برای جابه‌جایی مربی، این نوار را بکش' } });
    const meta = top.createDiv({ cls: 'mll5-top-meta' });
    const mascot = meta.createDiv({ cls: 'mll5-mascot', attr: { 'aria-hidden': 'true' } });
    mascot.createEl('img', { cls: 'mll5-mascot-img', attr: { src: MLL_COACH_LOGO_DATA_URL, alt: '' } });
    const kickerWrap = meta.createDiv({ cls: 'mll5-kicker-wrap' });
    const grip = kickerWrap.createSpan({ cls: 'mll5-grip', attr: { 'aria-hidden': 'true' } });
    try { setIcon(grip, 'grip-horizontal'); } catch (_) { grip.setText('⋮⋮'); }
    kickerWrap.createDiv({ cls: 'mll5-kicker', text: label });
    kickerWrap.createDiv({ cls: 'mll5-kicker-sub', text: this.courseDefinition?.coachLabel || 'مربی تعاملی Markdown' });
    meta.createDiv({ cls: 'mll5-count', text: `${this.state.lessonIndex + 1} از ${this.lessons.length}` });
    this.registerDomEvent(top, 'pointerdown', event => this.beginCoachDrag(event, top));

    const actions = top.createDiv({ cls: 'mll5-top-actions' });
    if (this.canGoBack()) {
      const back = actions.createEl('button', { cls: 'mll5-nav-icon', attr: { type: 'button', 'aria-label': 'برگشت کامل به مرحلهٔ قبل', title: 'مرحلهٔ قبل' } });
      try { setIcon(back, 'arrow-right'); } catch (_) { back.setText('↩'); }
      this.registerDomEvent(back, 'click', () => this.goBack());
    }
    const minimize = actions.createEl('button', { cls: 'mll5-nav-icon', attr: { type: 'button', 'aria-label': 'کوچک یا بزرگ کردن مربی', 'aria-expanded': String(!this.minimized), title: 'کوچک / بزرگ' } });
    minimize.setText(this.minimized ? '+' : '−');
    this.registerDomEvent(minimize, 'click', () => {
      this.minimized = !this.minimized;
      this.card.toggleClass('is-minimized', this.minimized);
      minimize.setText(this.minimized ? '+' : '−');
      minimize.setAttribute('aria-expanded', String(!this.minimized));
      this.scheduleReposition();
    });
    const close = actions.createEl('button', { cls: 'mll5-nav-icon mll5-close', attr: { type: 'button', 'aria-label': 'بستن آموزش؛ پیشرفت حفظ می‌شود', title: 'بستن آموزش؛ پیشرفت حفظ می‌شود' } });
    close.setText('×');
    this.registerDomEvent(close, 'click', () => this.plugin.stop(true));

    const count = this.state.completed.length;
    const progress = this.card.createDiv({ cls: 'mll5-progress', attr: { role: 'progressbar', 'aria-label': 'درس‌های تکمیل‌شده', 'aria-valuenow': String(count), 'aria-valuemin': '0', 'aria-valuemax': String(this.lessons.length) } });
    progress.createDiv({ cls: 'mll5-progress-fill', attr: { style: `width:${count / this.lessons.length * 100}%` } });
  }

  positionScopeKey() {
    return `${this.lesson?.id || 'none'}:${this.state.stage}`;
  }

  captureCardPosition() {
    if (!this.card?.isConnected) return null;
    const r = this.card.getBoundingClientRect();
    return isRectVisible(r) ? { left: r.left, top: r.top, scope: this.positionScopeKey() } : null;
  }

  beginCoachDrag(event, handle) {
    if (event.button !== 0 || event.target.closest('button, a, input, select, textarea')) return;
    this.dragCleanup?.();
    const rect = this.card.getBoundingClientRect();
    this.dragState = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, startLeft: rect.left, startTop: rect.top };
    this.manualPositionScope = this.positionScopeKey();
    this.manualPosition = { left: rect.left, top: rect.top };
    this.completePinnedPosition = null;
    this.demoPinnedPosition = null;
    this.card.addClass('is-dragging');
    handle.setPointerCapture?.(event.pointerId);
    event.preventDefault();

    const move = e => {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      const cardRect = this.card.getBoundingClientRect();
      const left = clamp(this.dragState.startLeft + e.clientX - this.dragState.startX, 8, Math.max(8, window.innerWidth - cardRect.width - 8));
      const top = clamp(this.dragState.startTop + e.clientY - this.dragState.startY, 8, Math.max(8, window.innerHeight - cardRect.height - 8));
      this.manualPosition = { left, top };
      this.card.style.left = `${left}px`;
      this.card.style.top = `${top}px`;
      this.card.dataset.placement = 'manual';
      this.lastCardPosition = { left, top };
    };
    const cleanupDrag = () => {
      this.dragState = null;
      this.card?.removeClass('is-dragging');
      document.removeEventListener('pointermove', move, true);
      document.removeEventListener('pointerup', end, true);
      document.removeEventListener('pointercancel', end, true);
      this.dragCleanup = null;
    };
    const end = e => {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      try { handle.releasePointerCapture?.(e.pointerId); } catch (_) {}
      cleanupDrag();
    };
    this.dragCleanup = cleanupDrag;
    document.addEventListener('pointermove', move, true);
    document.addEventListener('pointerup', end, true);
    document.addEventListener('pointercancel', end, true);
  }

  restartCardEntranceAnimation() {
    if (!this.card || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    this.card.removeClass('mll5-animate-in');
    void this.card.offsetWidth;
    this.card.addClass('mll5-animate-in');
  }

  isRevisitHeld(stage = this.state.stage) {
    return !!this.revisitHold && this.revisitHold.lessonId === this.lesson?.id && this.revisitHold.stage === stage;
  }

  holdCurrentStageAfterBack() {
    this.revisitHold = { lessonId: this.lesson?.id, stage: this.state.stage };
  }

  clearRevisitHold() { this.revisitHold = null; }

  renderHeldContextIfNeeded() {
    if (this.state.stage === 'CONTEXT' && this.isRevisitHeld('CONTEXT')) this.renderHeldContext();
  }

  renderHeldContext() {
    this.resetCard();
    this.card.className = 'mll5-card mll5-stage-context';
    this.renderTop('مرور مرحله');
    this.card.createEl('h2', { text: 'این قدم قبلاً انجام شده' });
    this.card.createEl('p', { cls: 'mll5-short', text: 'برگشتی تا این بخش را مرور کنی. وقتی آماده‌ای، خودت ادامه بده.' });
    const next = this.card.createEl('button', { cls: 'mll5-primary', text: 'ادامه', attr: { type: 'button' } });
    this.registerDomEvent(next, 'click', async () => {
      this.clearRevisitHold();
      this.state.stage = 'DEMO_READY';
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    });
    this.updateTarget(null);
  }

  canGoBack() {
    return !(this.state.lessonIndex === 0 && this.state.stage === 'QUESTION');
  }

  async goBack() {
    if ((this.isBusy && this.state.stage !== 'DEMO_RUNNING') || this.isDestroyed || !this.state.active || !this.canGoBack()) return;
    const alreadyBusy = this.isBusy;
    if (!alreadyBusy) this.isBusy = true;
    try {
      if (this.state.stage === 'DEMO_RUNNING') {
        this.demoAbort = true;
        this.demoPaused = false;
        this.fastForwardDemo = false;
        this.state.stage = 'DEMO_READY';
      } else if (this.state.stage === 'FINISHED') {
        this.state.lessonIndex = Math.max(0, this.lessons.length - 1);
        this.state.stage = this.lesson.simulation ? 'QUESTION' : 'COMPLETE';
      } else if (this.state.stage === 'COMPLETE') {
        // Reviewing a previous stage must not erase completion or immediately auto-forward.
        this.state.stage = this.state.exercise?.lessonId === this.lesson.id ? 'EXERCISE' : (this.state.demoDone[this.lesson.id] ? 'DEMO_REVIEW' : 'DEMO_READY');
      } else if (this.state.stage === 'EXERCISE') {
        this.overlay?.hide();
        this.state.stage = this.state.demoDone[this.lesson.id] ? 'DEMO_REVIEW' : 'DEMO_READY';
      } else if (this.state.stage === 'DEMO_REVIEW') {
        this.state.stage = 'DEMO_READY';
      } else if (this.state.stage === 'DEMO_READY' || this.state.stage === 'CONTEXT') {
        this.state.stage = 'QUESTION';
      } else if (this.state.stage === 'QUESTION' && this.state.lessonIndex > 0) {
        this.state.lessonIndex -= 1;
        const prev = this.lessons[this.state.lessonIndex];
        this.state.stage = !prev.simulation && this.state.completed.includes(prev.id) ? 'COMPLETE' : 'QUESTION';
        this.state.createdCandidate = null;
        this.state.candidateVerified = false;
        if (this.state.exercise?.lessonId !== prev.id) this.state.exercise = null;
      }
      if (this.state.stage !== 'DEMO_READY') this.demoAbort = false;
      this.holdCurrentStageAfterBack();
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    } finally { if (!alreadyBusy) this.isBusy = false; }
  }


  renderQuestion() {
    const l = this.lesson;
    this.renderTop('آماده شو');
    if (!l.simulation && this.state.lessonIndex === 0 && !this.state.completed.length) {
      const welcome = this.card.createDiv({ cls: 'mll5-welcome' });
      welcome.createDiv({ cls: 'mll5-welcome-emblem', text: '✦', attr: { 'aria-hidden': 'true' } });
      welcome.createDiv({ cls: 'mll5-welcome-eyebrow', text: 'به کارگاه یادگیری خوش آمدی' });
      welcome.createEl('p', { text: '۱۵ قدم کوتاه؛ هر بار فقط یک کار.' });
    }
    this.card.createEl('h2', { text: l.title });
    this.card.createEl('p', { cls: 'mll5-overview', text: l.overview || l.explain || '' });
    if (l.simulation) {
      this.courseDefinition.renderPractice(this, l);
      if (!this.state.demoDone[l.id]) return;
    }
    const check = this.card.createDiv({ cls: 'mll5-quick-check' });
    check.createDiv({ cls: 'mll5-quick-check-label', text: 'یک سؤال کوتاه' });
    check.createEl('p', { cls: 'mll5-quick-check-question', text: l.question.q });
    const options = this.card.createDiv({ cls: 'mll5-options' });
    const selected = this.state.answers[l.id];
    const answered = l.question.options.some(opt => opt.id === selected && opt.correct);
    l.question.options.forEach(opt => {
      const btn = options.createEl('button', { cls: 'mll5-option', text: opt.label, attr: { type: 'button' } });
      if (selected === opt.id) btn.addClass(opt.correct ? 'is-correct' : 'is-wrong');
      btn.disabled = answered;
      this.registerDomEvent(btn, 'click', async () => {
        if (this.isBusy || this.state.stage !== 'QUESTION') return;
        this.isBusy = true;
        try {
          this.state.answers[l.id] = opt.id;
          await this.persistState();
          if (this.isDestroyed) return;
          await this.render();
          this.showInlineFeedback(opt.correct ? l.question.feedback : opt.feedback || 'یک بار دیگر از زاویهٔ کاربرد به سؤال نگاه کن.', opt.correct);
        } finally { this.isBusy = false; }
      });
    });
    this.card.createDiv({ cls: 'mll5-inline-feedback', attr: { 'aria-live': 'polite' } });
    if (answered) {
      this.showInlineFeedback(l.question.feedback, true);
      const next = this.card.createEl('button', { cls: 'mll5-primary', text: 'ادامه', attr: { type: 'button' } });
      this.registerDomEvent(next, 'click', () => this.continueQuestion());
    } else if (!l.simulation) this.renderAssistButton('پاسخ را نشان بده', 'question');
  }

  async finishPractice(lesson, feedback, transcript = '') {
    if (this.isBusy || this.isDestroyed || this.lesson !== lesson || this.state.stage !== 'QUESTION') return;
    this.isBusy = true;
    this.state.demoDone[lesson.id] = true;
    try {
      await this.persistState();
      if (this.isDestroyed) return;
      await this.render();
      const announcement = this.card.querySelector('.mlg-feedback');
      announcement?.setText(feedback);
      announcement?.setAttribute('data-result', 'ok');
      if (transcript) this.card.querySelector('.mlt-transcript')?.setText(transcript);
      this.card.querySelector('.mll5-quick-check')?.scrollIntoView?.({ block: 'nearest' });
      this.card.querySelector('.mll5-option')?.focus({ preventScroll: true });
    } finally { this.isBusy = false; }
  }

  async continueQuestion() {
    if (this.isBusy || this.state.stage !== 'QUESTION') return;
    const l = this.lesson;
    if (l.simulation && !this.state.demoDone[l.id]) return;
    if (!l.question.options.some(opt => opt.correct && opt.id === this.state.answers[l.id])) return;
    this.clearRevisitHold();
    this.isBusy = true;
    try {
      if (l.questionOnly) {
        if (!this.state.completed.includes(l.id)) this.state.completed.push(l.id);
        if (this.state.lessonIndex === this.lessons.length - 1) this.state.stage = 'FINISHED';
        else {
          this.state.lessonIndex += 1;
          this.state.stage = 'QUESTION';
        }
        this.state.createdCandidate = null;
        this.state.candidateVerified = false;
      } else this.state.stage = 'CONTEXT';
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    } finally { this.isBusy = false; }
  }

  renderAssistButton(label, mode) {
    const wrap = this.card.createDiv({ cls: 'mll5-assist-wrap' });
    const btn = wrap.createEl('button', { cls: 'mll5-assist', attr: { type: 'button' } });
    const icon = btn.createSpan({ cls: 'mll5-assist-icon' });
    try { setIcon(icon, mode === 'fast-forward' ? 'fast-forward' : 'mouse-pointer-click'); } catch (_) {}
    btn.createSpan({ text: label });
    btn.disabled = this.assistBusy;
    this.registerDomEvent(btn, 'click', async () => {
      if (this.assistBusy) return;
      this.assistBusy = true;
      btn.disabled = true;
      btn.addClass('is-busy');
      try { await this.assistCurrentStep(mode); }
      catch (err) {
        console.error('[MLL v5.1] assist error', err);
        new Notice('نتوانستم این گام را خودکار انجام بدهم؛ می‌توانی خودت ادامه بدهی.');
      }
      finally {
        this.assistBusy = false;
        if (btn.isConnected) { btn.disabled = false; btn.removeClass('is-busy'); }
      }
    });
  }

  async assistCurrentStep(mode) {
    if (!this.lesson || !this.state.active) return;
    if (mode === 'question' || this.state.stage === 'QUESTION') return this.assistQuestion();
    if (mode === 'context' || this.state.stage === 'CONTEXT') return this.assistContext(this.resolveContext());
    if (mode === 'demo' || this.state.stage === 'DEMO_READY') {
      await this.markAssisted('demo');
      return this.runDemo();
    }
    if (mode === 'fast-forward' || this.state.stage === 'DEMO_RUNNING') {
      this.fastForwardDemo = true;
      await this.markAssisted('demo-fast-forward');
      this.setDemoHint('»', 'نمونه را سریع‌تر کامل می‌کنم.');
      return;
    }
    if (mode === 'exercise' || this.state.stage === 'EXERCISE') return this.assistExercise();
  }

  async assistQuestion() {
    if (this.isBusy || this.state.stage !== 'QUESTION') return;
    const correct = this.lesson.question.options.find(option => option.correct);
    if (!correct) return;
    this.isBusy = true;
    try {
      this.state.answers[this.lesson.id] = correct.id;
      await this.markAssisted('question');
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    } finally { this.isBusy = false; }
  }

  async assistContext(ctx) {
    if (!ctx || ctx.done) {
      this.state.stage = 'DEMO_READY';
      await this.persistState();
      await this.render();
      return;
    }
    await this.markAssisted(`context:${ctx.key}`);
    await this.persistState();
    if (this.isDestroyed || !this.state.active) return;
    const key = ctx.key || '';

    if (key === 'open-left-sidebar') {
      await this.openLeftSidebar();
    } else if (key === 'show-file-explorer' || key === 'open-explorer') {
      await this.openFileExplorer();
    } else if (key === 'create-folder') {
      if (!this.getCourseFolderPath()) {
        await this.app.vault.createFolder(COURSE_FOLDER);
        this.state.courseFolderPath = COURSE_FOLDER;
      }
    } else if (key === 'new-note') {
      await this.createUntitledCandidate();
    } else if (key === 'rename-note') {
      await this.renameCandidateForLesson();
    } else if (key === 'move-note') {
      await this.moveCandidateToCourseFolder();
    } else if (key === 'open-target-note' || key.startsWith('open:')) {
      const path = key.startsWith('open:') ? key.slice(5) : this.resolveBoundPath(this.lesson.notePath);
      await this.openNotePath(path);
    } else if (key === 'edit-mode') {
      await this.ensureEditMode();
    } else if (key === 'missing-seed') {
      const seeded = await ensureSeedNotes(this.app, this.getCourseFolderPath() || COURSE_FOLDER, () => !this.isDestroyed);
      Object.assign(this.state.bindings, seeded);
    } else {
      new Notice('برای این گام اقدام خودکار ایمن تعریف نشده است؛ لطفاً خودت آن را انجام بده.');
    }

    await this.wait(120);
    await this.tick(true);
  }

  async openLeftSidebar() {
    if (isLeftSidebarOpen()) return;
    if (this.app.workspace.leftSplit?.expand) { this.app.workspace.leftSplit.expand(); return; }
    const toggle = findLeftSidebarToggle(true);
    if (toggle instanceof HTMLElement && typeof toggle.click === 'function') {
      toggle.click();
      await this.wait(240);
    }
  }

  async openFileExplorer() {
    if (findVisibleFileExplorer()) return;
    if (!isLeftSidebarOpen()) {
      await this.openLeftSidebar();
      if (this.isDestroyed || !isLeftSidebarOpen()) return;
    }
    const opener = findFileExplorerOpener();
    if (opener instanceof HTMLElement && typeof opener.click === 'function') {
      opener.click();
      await this.wait(260);
      if (this.isDestroyed || findVisibleFileExplorer()) return;
    }
    try {
      const leaves = this.app.workspace.getLeavesOfType?.('file-explorer') || [];
      if (leaves.length && this.app.workspace.revealLeaf) {
        await this.app.workspace.revealLeaf(leaves[0]);
        return;
      }
      const leaf = this.app.workspace.getLeftLeaf?.(false);
      if (leaf?.setViewState) {
        await leaf.setViewState({ type: 'file-explorer', active: true });
        if (this.app.workspace.revealLeaf) await this.app.workspace.revealLeaf(leaf);
      }
    } catch (err) { console.debug('[MLL v5.2] open explorer fallback failed', err); }
  }

  getCourseFolderPath() {
    const saved = this.state.courseFolderPath;
    if (saved && this.app.vault.getAbstractFileByPath(saved) instanceof TFolder) return saved;
    const exact = this.app.vault.getAbstractFileByPath(COURSE_FOLDER);
    if (exact instanceof TFolder) { this.state.courseFolderPath = exact.path; return exact.path; }
    const flexible = findFlexibleFolder(this.app, COURSE_FOLDER);
    if (flexible) { this.state.courseFolderPath = flexible.path; return flexible.path; }
    return null;
  }

  resolveBoundPath(canonicalPath) {
    if (!canonicalPath) return null;
    const bound = this.state.bindings?.[canonicalPath];
    if (bound && this.app.vault.getAbstractFileByPath(bound) instanceof TFile) return bound;
    const base = canonicalPath?.split('/').pop()?.replace(/\.md$/i, '');
    const folderPath = this.getCourseFolderPath();
    const scopedPath = folderPath ? `${folderPath}/${canonicalPath.split('/').pop()}` : canonicalPath;
    if (this.app.vault.getAbstractFileByPath(scopedPath) instanceof TFile) return scopedPath;
    const flexible = base ? findFlexibleFile(this.app, base, folderPath) : null;
    if (flexible) {
      if (!this.state.bindings) this.state.bindings = {};
      this.state.bindings[canonicalPath] = flexible.path;
      return flexible.path;
    }
    return canonicalPath;
  }

  bindCanonical(canonicalPath, actualPath) {
    if (!canonicalPath || !actualPath) return;
    if (!this.state.bindings) this.state.bindings = {};
    this.state.bindings[canonicalPath] = actualPath;
  }

  // Only files created while this tutorial step was active may become candidates.
  // Never infer ownership from a filename, location, or whichever note happens to be active.
  getCreationCandidateFile() {
    const path = this.state.createdCandidate;
    const file = path ? this.app.vault.getAbstractFileByPath(path) : null;
    return this.state.candidateVerified === true && file instanceof TFile && file.extension === 'md' ? file : null;
  }

  desiredTargetInfo() {
    if (this.lesson.context === 'CREATE_FIRST_NOTE') return { path: NOTES.structure, base: 'آموزش 01 - ساختار متن' };
    if (this.lesson.context === 'CREATE_FINAL_NOTE') return { path: NOTES.final, base: 'سؤال‌های مرور من' };
    return { path: this.lesson.notePath, base: this.lesson.notePath?.split('/').pop()?.replace(/\.md$/i, '') || 'یادداشت' };
  }

  async createUntitledCandidate() {
    let n = 0, path;
    do {
      const name = n === 0 ? 'بدون نام.md' : `بدون نام ${n + 1}.md`;
      path = name;
      n += 1;
    } while (this.app.vault.getAbstractFileByPath(path));
    const file = await this.app.vault.create(path, '');
    this.state.createdCandidate = file.path;
    this.state.candidateVerified = true;
    await this.persistState();
    if (!this.isDestroyed) await this.app.workspace.getLeaf(false).openFile(file);
  }

  async renameCandidateForLesson() {
    const info = this.desiredTargetInfo();
    const candidate = this.getCreationCandidateFile();
    if (!(candidate instanceof TFile)) { new Notice('Note مربوط به این مرحله پیدا نشد. Note تازه را فعال کن و دوباره بزن.'); return; }
    const parent = candidate.parent?.path && candidate.parent.path !== '/' ? `${candidate.parent.path}/` : '';
    const newPath = `${parent}${info.base}.md`;
    if (candidate.path === newPath) return;
    if (this.app.vault.getAbstractFileByPath(newPath)) { new Notice('یادداشتی با این نام وجود دارد؛ نام دیگری انتخاب کن.'); return; }
    if (this.app.fileManager?.renameFile) await this.app.fileManager.renameFile(candidate, newPath);
    else if (this.app.vault.rename) await this.app.vault.rename(candidate, newPath);
    this.state.createdCandidate = newPath;
    await this.persistState();
  }

  async moveCandidateToCourseFolder() {
    const info = this.desiredTargetInfo();
    const candidate = this.getCreationCandidateFile();
    if (!(candidate instanceof TFile)) { new Notice('Note مربوط به این مرحله پیدا نشد. Note تازه را فعال کن و دوباره بزن.'); return; }
    let folderPath = this.getCourseFolderPath();
    if (!folderPath) {
      await this.app.vault.createFolder(COURSE_FOLDER);
      folderPath = COURSE_FOLDER;
      this.state.courseFolderPath = folderPath;
    }
    if (this.isDestroyed || !this.state.active) return;
    const destination = `${folderPath}/${candidate.name}`;
    if (candidate.path !== destination && this.app.vault.getAbstractFileByPath(destination)) { new Notice('در پوشهٔ تمرین یادداشتی با این نام وجود دارد. نام را تغییر بده.'); return; }
    if (candidate.path !== destination) {
      if (this.app.fileManager?.renameFile) await this.app.fileManager.renameFile(candidate, destination);
      else if (this.app.vault.rename) await this.app.vault.rename(candidate, destination);
      this.state.createdCandidate = destination;
    }
    this.bindCanonical(info.path, this.state.createdCandidate || destination);
    await this.persistState();
    const movedPath = this.state.createdCandidate || destination;
    if (!this.isDestroyed && getActiveFile(this.app)?.path !== movedPath) await this.openNotePath(movedPath);
  }

  async openNotePath(path) {
    const file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof TFile)) return;
    const leaf = this.app.workspace.getLeaf(false);
    await leaf.openFile(file);
    try { this.app.workspace.setActiveLeaf?.(leaf, { focus: true }); } catch (_) {}
  }

  async ensureEditMode() {
    const view = getActiveMarkdownView(this.app);
    if (!view || view.getMode() === 'source') return;
    await view.leaf.setViewState({ ...view.leaf.getViewState(), state: { ...view.getState(), mode: 'source' } });
    if (!this.isDestroyed) view.editor?.focus();
  }

  async assistExercise() {
    if (this.isBusy || this.isDestroyed) return;
    const l = this.lesson, ex = this.state.exercise;
    const view = getActiveMarkdownView(this.app);
    if (!ex || ex.lessonId !== l.id || view?.file?.path !== ex.notePath || view.getMode() !== 'source') {
      new Notice('برای افزودن نمونه، یادداشت تمرین را در حالت ویرایش باز کن.'); return;
    }
    const region = locateExercise(view.editor.getValue(), ex);
    if (!region.valid) { new Notice('محدودهٔ تمرین پیدا نشد؛ از «فضای تمرین تازه» استفاده کن.'); return; }
    const sample = getAssistExerciseText(l.id);
    if (!sample) return;
    const at = view.editor.offsetToPos(region.end);
    const hasFollowingSection = region.end < view.editor.getValue().length;
    const prefix = region.text.trim() ? (region.text.endsWith('\n') ? '\n' : '\n\n') : '';
    view.editor.replaceRange(prefix + sample + (hasFollowingSection ? '\n\n' : ''), at);
    await this.markAssisted('exercise');
    await this.persistState();
    this.requestTick(true);
  }

  async markAssisted(kind) {
    const id = this.lesson?.id || 'unknown';
    if (!this.state.assisted) this.state.assisted = {};
    if (!Array.isArray(this.state.assisted[id])) this.state.assisted[id] = [];
    if (!this.state.assisted[id].includes(kind)) this.state.assisted[id].push(kind);
  }

  showInlineFeedback(text, good) {
    const el = this.card.querySelector('.mll5-inline-feedback');
    if (!el) return;
    el.textContent = text || '';
    el.className = `mll5-inline-feedback ${good ? 'is-good' : 'is-soft'}`;
  }

  async renderContext(ctx) {
    if (this.isDestroyed || !this.card) return;
    this.resetCard();
    this.card.className = 'mll5-card mll5-stage-context';
    this.card.toggleClass('is-minimized', this.minimized);
    this.lastContextKey = JSON.stringify([ctx.done, ctx.key, ctx.text, ctx.detail]);
    this.renderTop('یک قدم');
    this.card.createEl('h2', { text: ctx.title || 'محیط را آماده کن' });
    const action = this.card.createDiv({ cls: 'mll5-one-action' });
    action.createDiv({ cls: 'mll5-action-icon', text: '→' });
    action.createDiv({ cls: 'mll5-action-text', text: ctx.text });
    if (ctx.detail) this.card.createDiv({ cls: 'mll5-note', text: ctx.detail });
    this.renderAssistButton('این گام را برایم انجام بده', 'context');
    this.updateTarget(ctx.target);
  }

  renderDemoReady() {
    const l = this.lesson;
    this.renderTop('نگاه کن');
    this.card.createEl('h2', { text: l.title });
    this.card.createEl('p', { cls: 'mll5-short', text: l.explain });
    if (l.syntaxFacts?.length) {
      const facts = this.card.createDiv({ cls: 'mll5-syntax-facts' });
      l.syntaxFacts.slice(0, 3).forEach(f => {
        const row = facts.createDiv({ cls: 'mll5-syntax-row' });
        row.createEl('code', { text: f.token });
        row.createSpan({ text: f.meaning });
      });
    }
    const btn = this.card.createEl('button', { cls: 'mll5-primary', text: l.demoLabel || 'نمونه را ببین', attr: { type: 'button' } });
    this.registerDomEvent(btn, 'click', () => this.runDemo());
    const practice = this.card.createEl('button', { cls: 'mll5-help', text: 'خودم از حافظه تمرین می‌کنم', attr: { type: 'button' } });
    this.registerDomEvent(practice, 'click', () => this.insertExercise(false));
    this.card.createDiv({ cls: 'mll5-note', text: 'نمونه ابتدا اینجا نمایش داده می‌شود؛ افزودن آن به یادداشت با انتخاب توست.' });
    this.updateTarget(findActiveEditor());
  }

  renderDemoRunning() {
    this.renderTop('نگاه کن');
    this.card.createEl('h2', { text: 'علامت‌ها را دنبال کن' });
    this.demoHintEl = this.card.createDiv({ cls: 'mll5-demo-hint', attr: { 'aria-live': 'polite' } });
    this.demoHintEl.createEl('code', { text: '…' });
    this.demoHintEl.createSpan({ text: 'Syntax آهسته‌تر نوشته می‌شود؛ به علامت‌ها نگاه کن.' });
    const panels = this.card.createDiv({ cls: 'mll5-demo-panels' });
    const sourcePanel = panels.createDiv({ cls: 'mll5-panel mll5-panel-source' });
    sourcePanel.createDiv({ cls: 'mll5-panel-title', text: 'Markdown' });
    this.demoSourceEl = sourcePanel.createEl('pre', { cls: 'mll5-demo-source', attr: { dir: 'auto', tabindex: '0', 'aria-label': 'متن Markdown نمونه' } });
    this.demoPreviewEl = panels.createDiv({ cls: 'mll5-demo-preview mll5-panel mll5-panel-preview' });
    this.demoPreviewEl.createDiv({ cls: 'mll5-panel-title mll5-demo-preview-title', text: 'پیش‌نمایش' });
    this.demoPreviewEl.createDiv({ cls: 'mll5-demo-preview-body' });
    const controls = this.card.createDiv({ cls: 'mll5-demo-controls' });
    const pause = controls.createEl('button', { cls: 'mll5-demo-control', text: this.demoPaused ? 'ادامه' : 'توقف', attr: { type: 'button' } });
    const skip = controls.createEl('button', { cls: 'mll5-demo-control', text: 'نمایش کامل', attr: { type: 'button' } });
    this.registerDomEvent(pause, 'click', () => {
      this.demoPaused = !this.demoPaused;
      pause.setText(this.demoPaused ? 'ادامه' : 'توقف');
    });
    this.registerDomEvent(skip, 'click', async () => {
      this.fastForwardDemo = true;
      this.demoPaused = false;
      await this.markAssisted('demo-fast-forward');
      this.setDemoHint('»', 'باقی نمونه را یک‌جا کامل می‌کنم.');
    });
    this.updateTarget(null);
  }

  setDemoHint(token, meaning) {
    if (!this.demoHintEl) return;
    this.demoHintEl.empty();
    if (token) this.demoHintEl.createEl('code', { text: token });
    this.demoHintEl.createSpan({ text: meaning || 'به شکل ساخته‌شدن Markdown نگاه کن.' });
  }

  // Render at semantic segment boundaries, not every character (avoids flicker and heavy DOM work).
  async updateLiveDemoPreview(markdown) {
    const preview = this.demoPreviewEl;
    const body = preview?.querySelector('.mll5-demo-preview-body');
    if (!(body instanceof HTMLElement) || !markdown?.trim()) return;
    const epoch = ++this.livePreviewEpoch;
    body.empty();
    try {
      await MarkdownRenderer.render(this.app, markdown, body, this.resolveBoundPath(this.lesson.notePath) || '', this.renderScope);
      if (epoch !== this.livePreviewEpoch || this.isDestroyed || !body.isConnected) return;
      preview.addClass('is-visible');
    } catch (_) {
      if (epoch === this.livePreviewEpoch && body.isConnected) { body.setText(markdown); preview.addClass('is-visible'); }
    }
  }

  async showDemoPreview() {
    const markdown = this.lesson.demo.filter(seg => seg.kind !== 'pause').map(seg => seg.text || '').join('');
    if (!markdown || !this.demoPreviewEl) return;
    const body = this.demoPreviewEl.querySelector('.mll5-demo-preview-body');
    if (!(body instanceof HTMLElement)) return;
    body.empty?.();
    try {
      await MarkdownRenderer.render(this.app, markdown, body, this.resolveBoundPath(this.lesson.notePath) || '', this.renderScope);
      if (this.isDestroyed || !body.isConnected) return;
      this.demoPreviewEl.addClass('is-visible');
      this.scheduleReposition();
    } catch (_) { body.setText(markdown); this.demoPreviewEl?.addClass('is-visible'); }
  }

  updateDemoAnchor() {
    this.scheduleReposition();
  }

  async waitForDemoResume() {
    while (this.demoPaused && !this.fastForwardDemo && this.state.active && this.state.stage === 'DEMO_RUNNING' && !this.isDestroyed) {
      await this.wait(80);
    }
  }

  async renderExercise() {
    const l = this.lesson;
    this.renderTop('حالا تو');
    this.card.createEl('h2', { text: l.exerciseTitle || 'همین کار را خودت انجام بده' });
    this.card.createEl('p', { cls: 'mll5-short', text: l.task });
    const status = this.card.createDiv({ cls: 'mll5-exercise-status', attr: { 'aria-live': 'polite' } });
    const result = await this.validateCurrentExercise();
    if (this.isDestroyed || !status.isConnected) return;
    status.setText(this.isRevisitHeld('EXERCISE') && result.complete
      ? 'این تمرین قبلاً کامل شده؛ می‌توانی مرورش کنی یا خودت ادامه بدهی.'
      : (result.next || 'در همان فضای مشخص‌شده بنویس.'));
    if (this.isRevisitHeld('EXERCISE') && result.complete) {
      const continueBtn = this.card.createEl('button', { cls: 'mll5-primary', text: 'ادامه', attr: { type: 'button' } });
      this.registerDomEvent(continueBtn, 'click', async () => {
        this.clearRevisitHold();
        if (!this.state.completed.includes(this.lesson.id)) this.state.completed.push(this.lesson.id);
        this.state.stage = 'COMPLETE';
        await this.persistState();
        if (!this.isDestroyed) await this.render();
      });
    }
    const help = this.card.createEl('button', { cls: 'mll5-help', text: 'اگر گیر کردم', attr: { type: 'button' } });
    this.registerDomEvent(help, 'click', async () => {
      await this.markAssisted('hint');
      await this.persistState();
      if (this.isDestroyed) return;
      const guide = getHelpGuide(l);
      const box = document.createElement('div');
      box.className = 'mll5-help-text';
      const title = document.createElement('strong');
      title.textContent = 'این را تایپ کن:';
      box.appendChild(title);
      const text = document.createElement('p');
      text.textContent = guide.text;
      box.appendChild(text);
      if (guide.example) {
        const code = document.createElement('code');
        code.textContent = guide.example;
        box.appendChild(code);
      }
      help.replaceWith(box);
      this.scheduleReposition();
    });
    this.renderAssistButton('یک نمونه برایم بنویس', 'exercise');
    const open = this.card.createEl('button', { cls: 'mll5-help', text: 'باز کردن یادداشت تمرین', attr: { type: 'button' } });
    this.registerDomEvent(open, 'click', async () => { await this.openNotePath(this.state.exercise.notePath); if (!this.isDestroyed) await this.ensureEditMode(); });
    const fresh = this.card.createEl('button', { cls: 'mll5-help', text: 'فضای تمرین تازه', attr: { type: 'button' } });
    this.registerDomEvent(fresh, 'click', () => this.insertExercise(false));
    this.overlay?.showForCurrentExercise();
    this.updateTarget(this.overlay?.getProtectedElement() || findActiveEditor());
  }

  updateExerciseStatus(result) {
    const el = this.card?.querySelector('.mll5-exercise-status');
    if (el && result?.next) el.textContent = result.next;
  }

  renderComplete() {
    this.renderTop('عالیه!');
    if (!this.celebratedLessons.has(this.lesson.id)) {
      this.celebratedLessons.add(this.lesson.id);
      this.launchConfetti(false);
    }
    const badge = this.card.createDiv({ cls: 'mll5-success-eyebrow', text: 'یک قدم جلوتر' });
    const box = this.card.createDiv({ cls: 'mll5-success' });
    const icon = box.createDiv({ cls: 'mll5-success-icon' }); setIcon(icon, 'check');
    box.createDiv({ cls: 'mll5-success-text', text: this.state.assisted[this.lesson.id]?.includes('exercise') ? 'ساختار نمونه درست است. این تمرین با کمک انجام شد؛ برای سنجش یادگیری، یک بار هم از حافظه تکرارش کن.' : this.lesson.success || 'ساختار درست است؛ معنای نوشته‌ات را هم خودت بررسی کن.' });
    const next = this.card.createEl('button', { cls: 'mll5-primary', text: 'ادامه', attr: { type: 'button' } });
    this.registerDomEvent(next, 'click', () => this.advanceAfterSuccess());
    const retry = this.card.createEl('button', { cls: 'mll5-help', text: 'دوباره از حافظه تمرین می‌کنم', attr: { type: 'button' } });
    this.registerDomEvent(retry, 'click', () => this.insertExercise(false, true));
  }

  renderFinished() {
    this.resetCard();
    this.card.className = 'mll5-card mll5-finish mll5-finish-screen';
    if (!this.finishCelebrated) {
      this.finishCelebrated = true;
      this.launchConfetti(true);
    }
    const close = this.card.createEl('button', { cls: 'mll5-close mll5-close-finish', text: '×', attr: { type: 'button', 'aria-label': 'بستن آموزش' } });
    this.registerDomEvent(close, 'click', () => this.plugin.stop(true));
    this.card.createDiv({ cls: 'mll5-finish-eyebrow', text: 'پایان کارگاه · شروع تمرین مستقل' });
    const icon = this.card.createDiv({ cls: 'mll5-finish-icon' }); setIcon(icon, 'sparkles');
    this.card.createEl('h2', { text: this.courseDefinition?.finishTitle || 'حالا Markdown فقط علامت نیست.' });
    this.card.createEl('p', { text: this.courseDefinition?.finishText || 'دوره را تمام کردی. این بررسی، شکل Markdown را می‌سنجد؛ برای سنجش یادگیری، بعداً بدون دیدن نمونه یک یادداشت تازه بساز.' });
    const helped = Object.keys(this.state.assisted).filter(id => this.state.assisted[id]?.some(kind => ['exercise', 'question', 'hint'].includes(kind))).length;
    this.card.createEl('p', { text: this.lesson.simulation
      ? `${this.state.completed.length} مأموریت تمرینی کامل شد.`
      : `${this.state.completed.length} درس تکمیل شد؛ در ${helped} درس از پاسخ یا راهنمایی استفاده کردی.` });
    if (this.lesson.simulation) {
      const review = this.card.createEl('button', { cls: 'mll5-help', text: 'مرور آخرین مأموریت', attr: { type: 'button' } });
      this.registerDomEvent(review, 'click', () => this.goBack());
    }
    const btn = this.card.createEl('button', { cls: 'mll5-primary', text: 'تمام', attr: { type: 'button' } });
    this.registerDomEvent(btn, 'click', () => this.plugin.stop(true));
  }

  launchConfetti(big = false) {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const layer = document.body.createDiv({ cls: `mll5-confetti-layer ${big ? 'is-big' : 'is-small'}` });
    this.confettiLayers.add(layer);
    const palette = ['#8b5cf6','#22c55e','#f59e0b','#06b6d4','#ec4899','#f43f5e'];
    const total = big ? 72 : 18;
    const origin = this.card?.getBoundingClientRect?.();
    const ox = origin ? origin.left + origin.width / 2 : window.innerWidth / 2;
    const oy = origin ? origin.top + Math.min(origin.height * .45, 90) : window.innerHeight / 2;
    for (let i = 0; i < total; i++) {
      const bit = layer.createDiv({ cls: 'mll5-confetti-bit' });
      const angle = (Math.PI * 2 * i / total) + (Math.random() - .5) * .7;
      const distance = (big ? 170 : 85) + Math.random() * (big ? 300 : 95);
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance - (big ? 90 : 35);
      bit.style.left = `${ox}px`;
      bit.style.top = `${oy}px`;
      bit.style.setProperty('--dx', `${dx}px`);
      bit.style.setProperty('--dy', `${dy}px`);
      bit.style.setProperty('--spin', `${(Math.random() * 720 - 360).toFixed(0)}deg`);
      bit.style.setProperty('--delay', `${(Math.random() * (big ? 180 : 80)).toFixed(0)}ms`);
      bit.style.setProperty('--mll-confetti-color', palette[i % palette.length]);
      bit.style.width = `${5 + Math.random() * 6}px`;
      bit.style.height = `${8 + Math.random() * 10}px`;
      if (i % 5 === 0) bit.addClass('is-round');
    }
    const confettiTimer = window.setTimeout(() => {
      this.timers.delete(confettiTimer);
      layer.remove();
      this.confettiLayers.delete(layer);
    }, big ? 2100 : 1250);
    this.timers.add(confettiTimer);
  }

  resolveContext() {
    const l = this.lesson;
    if (l.context === 'NONE') return { done: true, key: 'none', text: '' };
    if (l.context === 'CREATE_FIRST_NOTE') return this.resolveCreateNoteContext(NOTES.structure, 'آموزش 01 - ساختار متن', false);
    if (l.context === 'CREATE_FINAL_NOTE') return this.resolveCreateNoteContext(NOTES.final, 'سؤال‌های مرور من', true);
    return this.resolveExistingNoteContext(l.notePath);
  }

  resolveCreateNoteContext(targetPath, desiredBase, finalNote) {
    const readyPath = this.resolveBoundPath(targetPath);
    const readyView = getActiveMarkdownView(this.app);
    if (readyView?.file?.path === readyPath && readyView.getMode() === 'source') return { done: true, key: 'ready', text: '' };
    if (!isLeftSidebarOpen()) return {
      done: false, key: 'open-left-sidebar', title: 'اول نوار فایل‌ها را باز کن',
      text: 'نوار سمت چپ بسته است. آن را باز کن.',
      target: findLeftSidebarToggle(true),
      detail: 'فعلاً فقط همین یک کار را انجام بده.'
    };

    const explorer = findVisibleFileExplorer();
    if (!explorer) return {
      done: false, key: 'show-file-explorer', title: 'اول Files را انتخاب کن',
      text: 'از تب‌های نوار کناری، Files را باز کن.',
      target: findFileExplorerOpener(),
      detail: 'بعد از انتخاب Files، دکمه ساخت پوشه مشخص می‌شود.'
    };

    let folderPath = this.getCourseFolderPath();
    if (!folderPath) return {
      done: false, key: 'create-folder', title: 'یک پوشه برای تمرین بساز',
      text: `یک پوشه بساز؛ اسمش می‌تواند مثلاً «${COURSE_FOLDER}» باشد.`,
      target: findNewFolderButton(),
      detail: 'نام دقیق مهم نیست؛ فقط یک پوشه مشخص برای تمرین‌ها داشته باش.'
    };

    let actualPath = this.resolveBoundPath(targetPath);
    let targetFile = this.app.vault.getAbstractFileByPath(actualPath);
    const candidate = this.getCreationCandidateFile();

    if (!(targetFile instanceof TFile)) {
      if (candidate instanceof TFile && candidate.extension === 'md') {
        if (isPlaceholderNoteName(candidate.basename)) return {
          done: false, key: 'rename-note', title: 'برای Note یک اسم بگذار',
          text: finalNote ? 'یک اسم معنادار برای Note انتخاب کن.' : `یک اسم معنادار بگذار؛ مثلاً «${desiredBase}».`,
          target: getActiveFile(this.app)?.path === candidate.path ? (findActiveNoteTitleElement() || findFileNode(candidate.path)) : findFileNode(candidate.path),
          detail: 'کادر بنفش باید روی عنوان خود Note باشد. لازم نیست دقیقاً همان نمونه را تایپ کنی.'
        };
        if (candidate.parent?.path !== folderPath) return {
          done: false, key: 'move-note', title: 'Note را داخل پوشه تمرین ببر',
          text: `از File Explorer خودِ Note را بگیر و داخل پوشه «${folderPath.split('/').pop()}» رها کن.`,
          target: findFileNode(candidate.path),
          detail: 'اگر Note را در Explorer نمی‌بینی، پوشه‌ای که داخلش است را باز کن.'
        };
        this.bindCanonical(targetPath, candidate.path);
        actualPath = candidate.path;
        targetFile = candidate;
      } else {
        return {
          done: false, key: 'new-note', title: finalNote ? 'یک Note برای خودت بساز' : 'یک Note جدید بساز',
          text: 'روی New note کلیک کن.',
          target: findNewNoteButton(),
        };
      }
    }

    const active = getActiveFile(this.app);
    if (!active || active.path !== actualPath) return {
      done: false, key: `open:${actualPath}`, title: 'حالا خودت پیدایش کن',
      text: `از File Explorer یادداشت «${targetFile.basename}» را پیدا کن و بازش کن.`,
      target: findFileNode(actualPath),
      detail: 'اگر همین Note همین حالا باز است، آموزش باید خودکار این قدم را رد کند.',
    };

    if (getActiveMarkdownView(this.app)?.getMode() !== 'source') return {
      done: false, key: 'edit-mode', title: 'برای نوشتن آماده شو',
      text: 'Note را در حالت ویرایش قرار بده.',
      target: findModeToggle() || activeLeafContent(),
    };

    return { done: true, key: 'ready', text: '' };
  }

  resolveExistingNoteContext(canonicalPath) {
    const actualPath = this.resolveBoundPath(canonicalPath);
    const file = this.app.vault.getAbstractFileByPath(actualPath);
    const readyView = getActiveMarkdownView(this.app);
    if (file instanceof TFile && readyView?.file?.path === file.path && readyView.getMode() === 'source') return { done: true, key: 'ready', text: '' };
    if (!(file instanceof TFile)) return { done: false, key: 'missing-seed', title: 'یک لحظه', text: 'یادداشت تمرین آماده نیست. می‌توانی از گزینه «برایم انجام بده» استفاده کنی.', target: null };

    if (!isLeftSidebarOpen()) return {
      done: false, key: 'open-left-sidebar', title: 'نوار سمت چپ را باز کن',
      text: 'برای پیدا کردن Note بعدی، ابتدا نوار سمت چپ را باز کن.',
      target: findLeftSidebarToggle(true),
    };

    const active = getActiveFile(this.app);
    if (!active || active.path !== actualPath) {
      const explorer = findVisibleFileExplorer();
      if (!explorer) return {
        done: false, key: 'show-file-explorer', title: 'اول Files را انتخاب کن',
        text: 'از تب‌های نوار کناری، Files را باز کن تا یادداشت‌ها دیده شوند.',
        target: findFileExplorerOpener(),
      };
      return {
        done: false, key: `open:${actualPath}`, title: 'یادداشت بعدی را پیدا کن',
        text: `از File Explorer یادداشت «${file.basename}» را پیدا کن و بازش کن.`,
        target: findFileNode(actualPath),
        detail: 'کادر بنفش باید روی خود نام Note قرار بگیرد، نه کل Files.',
      };
    }

    if (getActiveMarkdownView(this.app)?.getMode() !== 'source') return {
      done: false, key: 'edit-mode', title: 'حالت ویرایش',
      text: 'Note را در حالت ویرایش قرار بده.',
      target: findModeToggle() || activeLeafContent()
    };
    return { done: true, key: 'ready', text: '' };
  }

  async typeDemoSyntax(editor, seg, reduced) {
    const text = seg.text || '';
    if (this.isDestroyed || this.demoAbort || !this.state.active) throw new Error('MLL_DEMO_ABORT');
    const start = editor.getCursor();
    this.setDemoHint('', seg.meaning || 'این علامت بخشی از syntax است.');
    if (reduced || this.fastForwardDemo) {
      editor.replaceRange(text, start);
      const end = advanceCursor(start, text);
      editor.setSelection(start, end);
      this.setDemoHint(text, seg.meaning || 'این علامت بخشی از syntax است.');
      this.updateDemoAnchor();
      await this.wait(reduced ? 0 : 160);
      editor.setCursor(end);
      return;
    }
    let end = start;
    for (const ch of [...text]) {
      await this.waitForDemoResume();
      if (this.isDestroyed || this.demoAbort || !this.state.active) throw new Error('MLL_DEMO_ABORT');
      if (this.fastForwardDemo) {
        const typedLen = editor.posToOffset(end) - editor.posToOffset(start);
        const remaining = text.slice(typedLen);
        editor.setCursor(end);
        editor.replaceRange(remaining, end);
        end = advanceCursor(end, remaining);
        break;
      }
      editor.setCursor(end);
      editor.replaceRange(ch, end);
      end = advanceCursor(end, ch);
      editor.setSelection(start, end);
      this.setDemoHint(editor.getRange(start, end), seg.meaning || 'به این علامت‌ها دقت کن.');
      this.updateDemoAnchor();
      await this.wait(seg.charPause || 165);
    }
    editor.setSelection(start, end);
    this.setDemoHint(text, seg.meaning || 'این علامت بخشی از syntax است.');
    this.updateDemoAnchor();
    await this.waitForDemoResume();
    if (!this.fastForwardDemo) await this.wait(seg.pause || 1050);
    editor.setCursor(end);
  }

  async typeDemoText(editor, text, speed, reduced) {
    if (this.isDestroyed || this.demoAbort || !this.state.active) throw new Error('MLL_DEMO_ABORT');
    if (reduced || this.fastForwardDemo || !speed) {
      const p = editor.getCursor();
      editor.replaceRange(text, p);
      editor.setCursor(advanceCursor(p, text));
      this.updateDemoAnchor();
      return;
    }
    const chars = [...text];
    for (let i = 0; i < chars.length; i++) {
      await this.waitForDemoResume();
      if (this.isDestroyed || this.demoAbort || !this.state.active) throw new Error('MLL_DEMO_ABORT');
      const p = editor.getCursor();
      if (this.fastForwardDemo) {
        const remaining = chars.slice(i).join('');
        editor.replaceRange(remaining, p);
        editor.setCursor(advanceCursor(p, remaining));
        this.updateDemoAnchor();
        return;
      }
      const ch = chars[i];
      editor.replaceRange(ch, p);
      editor.setCursor(advanceCursor(p, ch));
      this.updateDemoAnchor();
      let delay = speed;
      if (ch === '\n') delay *= 3.2;
      else if (/[،؛.!؟?]/.test(ch)) delay *= 2.1;
      await this.wait(delay);
    }
  }

  async runDemo() {
    if (this.isBusy || this.isDestroyed || this.state.stage !== 'DEMO_READY') return;
    this.clearRevisitHold();
    this.isBusy = true;
    this.demoAbort = false;
    this.fastForwardDemo = false;
    this.demoPaused = false;
    try {
      this.state.stage = 'DEMO_RUNNING';
      await this.persistState();
      if (this.isDestroyed) return;
      await this.render();
      let lastPaint = null;
      const editor = new DemoBuffer(buffer => {
        if (this.isDestroyed || !this.demoSourceEl?.isConnected) return;
        const el = this.demoSourceEl;
        const selection = buffer.selection;
        const from = selection ? selection[0] : null;
        const to = selection ? selection[1] : null;
        // A cursor-only update often follows insertion. If the displayed value
        // and highlight are identical, do not recreate text and mark nodes.
        if (!lastPaint || lastPaint.el !== el || lastPaint.value !== buffer.value ||
            lastPaint.selected !== !!selection || lastPaint.from !== from || lastPaint.to !== to) {
          el.empty();
          if (selection) {
            el.appendText(buffer.value.slice(0, from));
            el.createEl('mark', { text: buffer.value.slice(from, to) });
            el.appendText(buffer.value.slice(to));
          } else el.setText(buffer.value);
          lastPaint = { el, value: buffer.value, selected: !!selection, from, to };
        }
        // Preserve the original scroll behavior, including cursor-only updates.
        el.scrollTop = el.scrollHeight;
      });
      const reduced = this.plugin.settings.demoSpeed === 'instant' || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const factor = this.plugin.settings.demoSpeed === 'normal' ? 0.45 : 1;
      for (const seg of this.lesson.demo) {
        await this.waitForDemoResume();
        if (this.isDestroyed || this.demoAbort || !this.state.active) return;
        if (seg.kind === 'pause') { if (!reduced && !this.fastForwardDemo) await this.wait((seg.ms || 650) * factor); }
        else if (seg.kind === 'syntax') await this.typeDemoSyntax(editor, { ...seg, charPause: (seg.charPause || 165) * factor, pause: (seg.pause || 1050) * factor }, reduced);
        else {
          this.setDemoHint('', seg.meaning || 'حالا متن معمولی نوشته می‌شود.');
          await this.typeDemoText(editor, seg.text, (seg.speed || 68) * factor, reduced);
        }
        if (this.isDestroyed || this.demoAbort) return;
        if (seg.kind !== 'pause') await this.updateLiveDemoPreview(editor.getValue());
      }
      if (this.isDestroyed || !this.state.active) return;
      this.state.stage = 'DEMO_REVIEW';
      this.state.demoDone[this.lesson.id] = true;
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    } catch (err) {
      if (this.isDestroyed || err?.message === 'MLL_DEMO_ABORT') return;
      this.state.stage = 'DEMO_READY';
      this.plugin.reportError(err);
      await this.render();
    } finally { this.isBusy = false; }
  }

  async renderDemoReview() {
    this.renderTop('نمونه را بررسی کن');
    this.card.createEl('h2', { text: this.lesson.title });
    const markdown = this.lesson.demo.filter(seg => seg.kind !== 'pause').map(seg => seg.text || '').join('');
    const panels = this.card.createDiv({ cls: 'mll5-demo-panels' });
    const sourcePanel = panels.createDiv({ cls: 'mll5-panel mll5-panel-source' });
    sourcePanel.createDiv({ cls: 'mll5-panel-title', text: 'Markdown' });
    sourcePanel.createEl('pre', { cls: 'mll5-demo-source', text: markdown, attr: { dir: 'auto', tabindex: '0', 'aria-label': 'متن Markdown نمونه' } });
    this.demoPreviewEl = panels.createDiv({ cls: 'mll5-demo-preview mll5-panel mll5-panel-preview' });
    this.demoPreviewEl.createDiv({ cls: 'mll5-panel-title mll5-demo-preview-title', text: 'نتیجهٔ همین Markdown' });
    this.demoPreviewEl.createDiv({ cls: 'mll5-demo-preview-body' });
    const insert = this.card.createEl('button', { cls: 'mll5-primary', text: 'افزودن نمونه و شروع تمرین', attr: { type: 'button' } });
    this.registerDomEvent(insert, 'click', () => this.insertExercise(true));
    const practice = this.card.createEl('button', { cls: 'mll5-help', text: 'فقط فضای تمرین؛ از حافظه می‌نویسم', attr: { type: 'button' } });
    this.registerDomEvent(practice, 'click', () => this.insertExercise(false));
    await this.showDemoPreview();
  }

  async insertExercise(includeDemo, retry = false) {
    if (this.isBusy || this.isDestroyed || !this.state.active) return;
    this.clearRevisitHold();
    this.isBusy = true;
    try {
      const l = this.lesson;
      const path = this.state.exercise?.notePath || this.resolveBoundPath(l.notePath);
      const view = getActiveMarkdownView(this.app);
      if (!path || view?.file?.path !== path || view.getMode() !== 'source') {
        new Notice('ابتدا یادداشت تمرین را در حالت ویرایش باز کن.');
        return;
      }
      const editor = view.editor, content = editor.getValue();
      if (splitFences(content).openFence) {
        new Notice('یک بلوک کد در یادداشت باز مانده است؛ ابتدا آن را با علامت پایانی ببند، سپس تمرین را اضافه کن.');
        return;
      }
      const markdown = l.demo.filter(seg => seg.kind !== 'pause').map(seg => seg.text || '').join('');
      const demo = includeDemo ? `${content ? '\n\n' : ''}## نمونه · ${l.demoName || l.title}\n\n${markdown}\n\n` : '';
      const section = createExerciseSection(content + demo, l);
      // A single synchronous insertion preserves all existing text and the undo boundary.
      editor.replaceRange(demo + section.addition, editor.offsetToPos(content.length));
      this.state.exercise = { lessonId: l.id, notePath: view.file.path, start: section.start, anchor: section.anchor };
      this.bindCanonical(l.notePath, view.file.path);
      if (retry) {
        this.state.completed = this.state.completed.filter(id => id !== l.id);
        this.state.assisted[l.id] = (this.state.assisted[l.id] || []).filter(kind => !['exercise', 'hint'].includes(kind));
      }
      this.state.stage = 'EXERCISE';
      editor.setCursor(editor.offsetToPos(section.start));
      editor.focus();
      await this.persistState();
      if (!this.isDestroyed) { await this.render(); this.overlay?.showForCurrentExercise(true); }
    } finally { this.isBusy = false; }
  }

  async validateCurrentExercise() {
    const ex = this.state.exercise, l = this.lesson;
    if (!ex || ex.lessonId !== l.id) return { complete: false, next: l.task };
    const file = this.app.vault.getAbstractFileByPath(ex.notePath);
    if (!(file instanceof TFile)) return { complete: false, next: 'یادداشت تمرین پیدا نشد؛ آن را بازیابی کن یا دوره را دوباره شروع کن.' };
    const view = getActiveMarkdownView(this.app);
    if (view?.file?.path !== ex.notePath || view.getMode() !== 'source') return { complete: false, next: 'برای ادامه، یادداشت تمرین را در حالت ویرایش باز کن.' };
    const region = locateExercise(view.editor.getValue(), ex);
    if (!region.valid) return { complete: false, next: ex.anchor ? 'عنوان محدودهٔ تمرین تغییر کرده یا تکراری است. «فضای تمرین تازه» را بزن و پاسخ را آنجا بنویس.' : 'این تمرین از نسخهٔ قدیمی است. «فضای تمرین تازه» را بزن و پاسخ قبلی را به آن منتقل کن.' };
    ex.start = region.start;
    return validateLesson(l.id, region.text);
  }

  async advanceAfterSuccess() {
    if (this.isDestroyed || this.isBusy || !this.state.active || this.state.stage !== 'COMPLETE') return;
    this.clearRevisitHold();
    this.isBusy = true;
    try {
      if (this.state.exercise) {
        const result = await this.validateCurrentExercise();
        if (this.isDestroyed) return;
        if (!result.complete) {
          // A closed note or switched view does not invalidate an already completed exercise.
          // Return to the exercise with a recoverable message instead of erasing progress.
          const file = this.app.vault.getAbstractFileByPath(this.state.exercise.notePath);
          if (!(file instanceof TFile)) {
            new Notice('یادداشت تمرین در دسترس نیست. فایل را بازیابی کن؛ پیشرفت قبلی حفظ شد.');
            return;
          }
          const activeView = getActiveMarkdownView(this.app);
          if (activeView?.file?.path !== file.path || activeView.getMode() !== 'source') {
            new Notice('برای بررسی دوباره، یادداشت تمرین را در حالت ویرایش باز کن.');
            return;
          }
          this.state.stage = 'EXERCISE';
          this.state.completed = this.state.completed.filter(id => id !== this.lesson.id);
          await this.persistState();
          if (!this.isDestroyed) await this.render();
          return;
        }
      }
      if (this.lesson.id === 'note') {
        const seeded = await ensureSeedNotes(this.app, this.getCourseFolderPath() || COURSE_FOLDER, () => !this.isDestroyed);
        if (this.isDestroyed) return;
        Object.assign(this.state.bindings, seeded);
      }
      this.overlay?.hide();
      this.state.exercise = null;
      if (this.state.lessonIndex >= this.lessons.length - 1) this.state.stage = 'FINISHED';
      else {
        this.state.lessonIndex += 1;
        this.state.stage = 'QUESTION';
        this.state.createdCandidate = null;
        this.state.candidateVerified = false;
      }
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    } finally { this.isBusy = false; }
  }

  async persistState() {
    if (this.isDestroyed) return;
    await this.persist({
      active: this.state.active,
      lessonIndex: this.state.lessonIndex,
      stage: this.state.stage,
      answers: { ...(this.state.answers || {}) },
      completed: [...(this.state.completed || [])],
      demoDone: { ...(this.state.demoDone || {}) },
      exercise: this.state.exercise ? { ...this.state.exercise } : null,
      createdCandidate: this.state.createdCandidate || null,
      candidateVerified: this.state.candidateVerified === true,
      assisted: { ...(this.state.assisted || {}) },
      bindings: { ...(this.state.bindings || {}) },
      courseFolderPath: this.state.courseFolderPath || null,
    });
  }

  updateTarget(target) {
    const normalized = normalizeTargetElement(target);
    if (this.currentTarget && this.currentTarget !== normalized) this.currentTarget.classList.remove('mll5-target');
    this.currentTarget = normalized;
    if (this.currentTarget) this.currentTarget.classList.add('mll5-target');
    this.scheduleReposition();
  }

  scheduleReposition() {
    if (this.isDestroyed || !this.card || this.raf) return;
    this.raf = window.requestAnimationFrame(() => {
      this.raf = null;
      this.reposition();
      this.overlay?.reposition();
    });
  }

  reposition() {
    if (this.isDestroyed || !this.card || this.dragState) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    const margin = 12;
    const cardRect = this.card.getBoundingClientRect();
    const protectedRects = collectProtectedRects(this);
    const elementRect = this.currentTarget?.getBoundingClientRect?.() || null;
    const stageAnchor = getStageAnchorRect(this);
    const targetRect = isRectVisible(elementRect) ? elementRect : (isRectVisible(this.demoAnchorRect) ? this.demoAnchorRect : stageAnchor);
    if (targetRect) protectedRects.push(expandRect(targetRect, this.state.stage === 'DEMO_RUNNING' ? 58 : 14));

    let best = null;
    if (this.manualPosition && this.manualPositionScope === this.positionScopeKey()) {
      best = { ...this.manualPosition, kind: 'manual', penalty: -1e12 };
    } else if (this.card.hasClass('mlg-vscode-card') && !this.minimized) {
      best = { left: (vw - cardRect.width) / 2, top: (vh - cardRect.height) / 2, kind: 'workshop' };
    } else if (this.plugin.settings.fixedPosition) {
      best = { left: vw - cardRect.width - margin, top: margin, kind: 'fixed', penalty: -1e11 };
    } else if (['DEMO_RUNNING','DEMO_REVIEW'].includes(this.state.stage) && this.demoPinnedPosition) {
      best = { left: this.demoPinnedPosition.left, top: this.demoPinnedPosition.top, kind: 'demo-pinned', penalty: -1e10 };
    } else if (this.state.stage === 'COMPLETE' && this.completePinnedPosition) {
      best = { left: this.completePinnedPosition.left, top: this.completePinnedPosition.top, kind: 'complete-pinned', penalty: -1e10 };
    } else {
      const candidates = buildCoachCandidates(cardRect.width, cardRect.height, vw, vh, targetRect);
      for (const c of candidates) {
        const rect = { left: c.left, top: c.top, right: c.left + cardRect.width, bottom: c.top + cardRect.height, width: cardRect.width, height: cardRect.height };
        let penalty = 0;
        protectedRects.forEach(r => { penalty += overlapArea(rect, r) * 45; });
        if (targetRect) penalty += distancePenalty(rect, targetRect) * 0.62;
        if (!targetRect && c.kind === 'sidebar') penalty -= 1200;
        if (targetRect && ['left','right','top','bottom','editor-gutter'].includes(c.kind)) penalty -= 1250;
        if (this.state.stage === 'EXERCISE' && c.kind === 'bottom') penalty -= 380;
        if (this.state.stage === 'DEMO_RUNNING' && ['left','right'].includes(c.kind)) penalty -= 420;
        // Hysteresis: staying near the previous placement is preferable to small up/down jumps.
        if (this.lastPlacement === c.kind) penalty -= 260;
        if (this.lastCardPosition) penalty += Math.hypot(c.left - this.lastCardPosition.left, c.top - this.lastCardPosition.top) * 0.12;
        if (rect.left < margin || rect.top < margin || rect.right > vw - margin || rect.bottom > vh - margin) penalty += 1e9;
        if (!best || penalty < best.penalty) best = { ...c, penalty };
      }
    }
    if (!best) best = { left: margin, top: margin, kind: 'fallback' };

    const left = clamp(best.left, margin, Math.max(margin, vw - cardRect.width - margin));
    const top = clamp(best.top, margin, Math.max(margin, vh - cardRect.height - margin));
    this.card.style.left = `${left}px`;
    this.card.style.top = `${top}px`;
    this.card.dataset.placement = best.kind;
    this.lastPlacement = best.kind;
    this.lastCardPosition = { left, top };
    if (['DEMO_RUNNING','DEMO_REVIEW'].includes(this.state.stage) && !this.demoPinnedPosition && best.kind !== 'manual') {
      this.demoPinnedPosition = { left, top };
    }

    if (elementRect && isRectVisible(elementRect)) {
      const target = normalizeSpotlightRect(this.currentTarget, elementRect);
      const pad = 6;
      this.spotlight.addClass('is-visible');
      this.spotlight.style.left = `${target.left - pad}px`;
      this.spotlight.style.top = `${target.top - pad}px`;
      this.spotlight.style.width = `${target.width + pad * 2}px`;
      this.spotlight.style.height = `${target.height + pad * 2}px`;
    } else {
      this.spotlight.removeClass('is-visible');
    }
  }

  destroy() {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    this.demoAbort = true;
    if (this.plugin.controller === this) this.plugin.controller = null;
    this.plugin.removeChild(this);
  }

  onunload() {
    this.isDestroyed = true;
    this.demoAbort = true;
    this.dragCleanup?.();
    for (const layer of this.confettiLayers) layer.remove();
    this.confettiLayers.clear();
    for (const timer of this.timers) window.clearTimeout(timer);
    this.timers.clear();
    for (const resolve of this.waiters.values()) resolve();
    this.waiters.clear();
    this.createdWhileWaiting.clear();
    this.overlay?.hide();
    this.currentTarget?.classList.remove('mll5-target');
    this.resizeObserver?.disconnect();
    if (this.raf) window.cancelAnimationFrame(this.raf);
    this.root?.remove();
  }
}

// ---- 30-editor-guidance.js ----
// ============================================================================
// Editor guidance overlay: exercise zone, ghost text and Caret beacon
// ============================================================================
class ExerciseOverlay extends Component {
  constructor(controller) {
    super();
    this.controller = controller;
    this.el = null;
    this.label = null;
    this.ghost = null;
    this.hover = false;
    this.focus = false;
    this.beacon = null;
    this.caretTip = null;
  }

  onload() {
    this.el = document.body.createDiv({ cls: 'mll5-exercise-zone' });
    this.el.setAttribute('dir', 'rtl');
    this.label = this.el.createDiv({ cls: 'mll5-exercise-label', text: '✍️ حالا تو' });
    this.ghost = this.el.createDiv({ cls: 'mll5-ghost' });
    this.beacon = document.body.createDiv({ cls: 'mll5-caret-beacon' });
    this.caretTip = document.body.createDiv({ cls: 'mll5-caret-tip', text: 'از اینجا شروع کن' });
    this.caretTip.setAttribute('dir', 'rtl');
  }

  getProtectedElement() { return this.el; }

  async showForCurrentExercise(forceCursor = false) {
    if (!this.el) return;
    this.el.addClass('is-visible');
    const l = this.controller.lesson;
    this.ghost.setText(l.ghost || 'اینجا بنویس…');
    if (this.caretTip) this.caretTip.setText(l.caretGuide || l.task || 'از اینجا شروع کن');
    const ex = this.controller.state.exercise;
    const view = getActiveMarkdownView(this.controller.app);
    if (forceCursor && ex && view && getActiveFile(this.controller.app)?.path === ex.notePath) {
      try { view.editor.setCursor(view.editor.offsetToPos(ex.start)); view.editor.focus(); } catch (_) {}
    }
    await this.refresh();
    this.reposition();
  }

  hide() {
    this.el?.removeClass('is-visible', 'has-text', 'is-focus', 'is-hover');
    if (this.el) this.el.style.visibility = 'visible';
    this.beacon?.removeClass('is-visible');
    this.caretTip?.removeClass('is-visible');
  }

  async refresh() {
    if (!this.el || this.controller.isDestroyed || this.controller.state.stage !== 'EXERCISE') { this.hide(); return; }
    const ex = this.controller.state.exercise;
    const view = getActiveMarkdownView(this.controller.app);
    const active = getActiveFile(this.controller.app);
    if (!ex || !view || active?.path !== ex.notePath || view.getMode() !== 'source') { this.hide(); return; }
    this.el.addClass('is-visible');
    const value = view.editor.getValue();
    const region = locateExercise(value, ex);
    if (!region.valid) { this.hide(); return; }
    const start = region.start;
    ex.start = start;
    const text = region.text;
    const cursorOffset = view.editor.posToOffset(view.editor.getCursor());
    this.focus = cursorOffset >= start && cursorOffset <= region.end;
    this.el.toggleClass('has-text', text.trim().length > 0);
    this.el.toggleClass('is-focus', this.focus);
    const hasText = text.trim().length > 0;
    this.ghost.toggleClass('is-hidden', hasText);
    const result = this.controller.lesson?.validate ? this.controller.lesson.validate(text) : null;
    if (this.caretTip) this.caretTip.setText(getAdaptiveCaretGuide(this.controller.lesson, text, result));
    this.caretTip?.toggleClass('is-dimmed', !!result?.complete);
    this.reposition();
  }

  updateHover(pointer) {
    if (!this.el?.hasClass('is-visible')) return;
    const r = this.el.getBoundingClientRect();
    this.hover = pointer.x >= r.left && pointer.x <= r.right && pointer.y >= r.top && pointer.y <= r.bottom;
    this.el.toggleClass('is-hover', this.hover);
  }

  reposition() {
    if (!this.el?.hasClass('is-visible')) return;
    const ex = this.controller.state.exercise;
    const view = getActiveMarkdownView(this.controller.app);
    const active = getActiveFile(this.controller.app);
    if (!ex || !view || active?.path !== ex.notePath) return;
    const editorDom = findActiveEditor();
    if (!editorDom) return;
    const editorRect = editorDom.getBoundingClientRect();
    const value = view.editor.getValue();
    const region = locateExercise(value, ex);
    if (!region.valid) { this.hide(); return; }
    const start = region.start;
    let top = editorRect.top + 80;
    let left = editorRect.left + 28;
    let right = editorRect.right - 28;
    let height = 74;
    try {
      const cm = view.editor.cm;
      if (cm?.coordsAtPos) {
        const a = cm.coordsAtPos(start);
        const b = cm.coordsAtPos(region.end);
        if (a) {
          if (a.bottom < editorRect.top || a.top > editorRect.bottom) {
            this.el.style.visibility = 'hidden';
            this.beacon?.removeClass('is-visible');
            this.caretTip?.removeClass('is-visible');
            return;
          }
          this.el.style.visibility = 'visible';
          top = a.top - 8;
          left = Math.max(editorRect.left + 18, a.left - 18);
          right = editorRect.right - 24;
          if (b) height = clamp((b.bottom - a.top) + 48, 74, 220);
        }
      }
    } catch (_) {}
    if (!Number.isFinite(top) || !Number.isFinite(left)) { this.hide(); return; }
    const width = Math.max(40, Math.min(right - left, editorRect.right - left - 8));
    this.el.style.left = `${left}px`;
    this.el.style.top = `${top}px`;
    this.el.style.width = `${width}px`;
    this.el.style.minHeight = `${height}px`;

    // A visual-only Caret guide: no marker or helper text is written to Markdown.
    try {
      const cm = view.editor.cm;
      const cursorOffset = view.editor.posToOffset(view.editor.getCursor());
      const guideOffset = this.focus ? cursorOffset : start;
      const caret = cm?.coordsAtPos?.(guideOffset);
      if (caret && caret.bottom > editorRect.top && caret.top < editorRect.bottom && this.beacon && this.caretTip) {
        const x = clamp(caret.left, editorRect.left + 8, editorRect.right - 8);
        const y = clamp(caret.top, editorRect.top + 8, editorRect.bottom - 26);
        this.beacon.style.left = `${x - 7}px`;
        this.beacon.style.top = `${y + 2}px`;
        this.beacon.addClass('is-visible');
        const tipWidth = 170;
        const gap = 44;
        const placeRight = x + tipWidth + gap < editorRect.right;
        const tipLeft = placeRight ? x + gap : Math.max(editorRect.left + 8, x - tipWidth - gap);
        this.caretTip.style.left = `${tipLeft}px`;
        this.caretTip.style.top = `${Math.max(editorRect.top + 8, y - 12)}px`;
        this.caretTip.toggleClass('is-right-of-caret', placeRight);
        this.caretTip.toggleClass('is-left-of-caret', !placeRight);
        this.caretTip.addClass('is-visible');
      } else {
        this.beacon?.removeClass('is-visible');
        this.caretTip?.removeClass('is-visible');
      }
    } catch (_) {}
  }

  onunload() {
    this.el?.remove();
    this.beacon?.remove();
    this.caretTip?.remove();
  }
}

// ---- 40-lessons.js ----
// ============================================================================
// Lesson content
// ============================================================================
function buildLessons() {
  const q = (text, options, feedback) => ({ q: text, options, feedback });
  const opt = (id, label, correct, feedback) => ({ id, label, correct, feedback });

  const lessons = [
    {
      id: 'intro', title: 'یادگیری بهتر، نه یادداشت بیشتر', context: 'NONE', notePath: null, questionOnly: true,
      question: q('وقتی مطلبی را خواندی، کدام کار بیشتر تو را مجبور می‌کند واقعاً آن را به یاد بیاوری؟', [
        opt('reread', 'همان متن را دوباره بخوانم', false),
        opt('retrieve', 'منبع را ببندم و از حافظه جواب بدهم', true),
        opt('mark', 'بخش‌های بیشتری را رنگی کنم', false),
      ], 'قرار است Markdown را برای ساختن فرصت‌های فکر کردن، بازیابی و مرور به کار ببریم.'),
      explain: 'Markdown یک روش ساده برای ساختار دادن به متن است.',
      syntaxFacts: [{ token: '#', meaning: 'علامت‌ها به متن نقش می‌دهند.' }],
      demoName: 'شروع',
      demo: [{ kind: 'text', text: 'این دوره را با ساختن یک دفتر واقعی شروع می‌کنیم.' }],
      task: 'یک جمله کوتاه بنویس: دوست داری چه چیزی را بهتر یاد بگیری؟',
      ghost: 'مثلاً: می‌خواهم زیست را طوری بخوانم که هفته بعد هم یادم بماند…',
      hint: 'فقط یک جمله از خودت کافی است.',
      success: 'خوبه؛ حالا برای این هدف یک محیط واقعی می‌سازیم.',
    },
    {
      id: 'note', title: 'Note؛ جایی برای فکر کردن', context: 'CREATE_FIRST_NOTE', notePath: NOTES.structure,
      question: q('برای تمرین Markdown بهتر است کجا کار کنی؟', [
        opt('popup', 'فقط داخل پنجره آموزش', false), opt('note', 'داخل یک Note واقعی در Obsidian', true), opt('memory', 'فقط syntax را حفظ کنم', false)
      ], 'چیزی که داخل Note واقعی می‌سازی بعد از پایان آموزش هم باقی می‌ماند.'),
      explain: 'Note همان فایل Markdown است؛ واحد اصلی نوشتن در Obsidian.',
      syntaxFacts: [], demoName: 'اولین Note',
      demo: [{ kind: 'text', text: 'این Note قرار است دفتر تمرین من باشد.' }],
      task: 'در فضای مشخص‌شده یک موضوع واقعی برای یادگیری بنویس.',
      ghost: 'مثلاً: موضوع من برای این هفته «حافظه و یادگیری» است…',
      hint: 'یک عبارت کوتاه کافی است؛ هنوز Markdown خاصی لازم نیست.',
      success: 'دفتر آماده شد؛ حالا به متن ساختار می‌دهیم.',
    },
    {
      id: 'headings', title: 'Heading؛ نقشه‌ی متن', context: 'EXISTING_NOTE', notePath: NOTES.structure,
      question: q('برای اینکه یک Note بلند را سریع‌تر مرور کنی، کدام ساختار مناسب‌تر است؟', [
        opt('allbold', 'همه متن را Bold کنم', false), opt('heading', 'بخش‌ها را با Heading نام‌گذاری کنم', true), opt('url', 'لینک خارجی اضافه کنم', false)
      ], 'Headingها به چشم نشان می‌دهند هر بخش درباره چیست.'),
      explain: 'Heading متن را به بخش‌های قابل مرور تقسیم می‌کند.',
      syntaxFacts: [
        { token: '#', meaning: 'عنوان اصلی' }, { token: '##', meaning: 'زیرعنوان' }, { token: '###', meaning: 'یک سطح پایین‌تر' }
      ], demoName: 'Heading',
      demo: [
        { kind: 'syntax', text: '#', meaning: '# یعنی عنوان اصلی' }, { kind: 'text', text: ' یادگیری بهتر\n' },
        { kind: 'syntax', text: '##', meaning: '## یعنی زیرعنوان' }, { kind: 'text', text: ' سؤال‌های مرور\n' },
        { kind: 'syntax', text: '###', meaning: '### یعنی بخش کوچک‌تر' }, { kind: 'text', text: ' مثال شخصی' },
      ],
      task: 'یک H2 برای بخشی که می‌خواهی بعداً مرور کنی بساز.',
      ghost: 'با ## شروع کن؛ مثلاً: ## چیزهایی که هنوز نمی‌فهمم',
      hint: 'دو # بنویس، یک فاصله بده، بعد عنوان را بنویس.',
    },
    {
      id: 'emphasis', title: 'تأکید؛ فقط روی چیز مهم', context: 'EXISTING_NOTE', notePath: NOTES.structure,
      question: q('اگر تقریباً همه متن را Bold کنی چه اتفاقی می‌افتد؟', [
        opt('strong', 'همه چیز واضح‌تر می‌شود', false), opt('lost', 'تأکید بصری ارزش خودش را از دست می‌دهد', true), opt('memory', 'همه چیز حتماً حفظ می‌شود', false)
      ], 'تأکید وقتی مفید است که انتخابی باشد.'),
      explain: 'Bold و Italic برای برجسته‌کردن محدودند، نه برای رنگی‌کردن همه صفحه.',
      syntaxFacts: [{ token: '**متن**', meaning: 'Bold' }, { token: '*متن*', meaning: 'Italic' }], demoName: 'Bold و Italic',
      demo: [
        { kind: 'syntax', text: '**', meaning: 'دو ستاره یعنی شروع Bold' }, { kind: 'text', text: 'اصل مهم' }, { kind: 'syntax', text: '**', meaning: 'دو ستاره Bold را می‌بندد' },
        { kind: 'text', text: ': قبل از نگاه کردن، تلاش کن.\n' },
        { kind: 'syntax', text: '*', meaning: 'یک ستاره یعنی Italic' }, { kind: 'text', text: 'یادآوری کوتاه' }, { kind: 'syntax', text: '*', meaning: 'Italic تمام شد' },
      ],
      task: 'یک نکته را Bold و یک واژه یا عبارت دیگر را Italic کن.',
      ghost: 'مثلاً: **اصل من:** ... و *یادآوری:* ...',
      hint: 'Bold: **متن**  |  Italic: *متن*',
    },
    {
      id: 'bullets', title: 'Bullet؛ ایده‌های هم‌سطح', context: 'EXISTING_NOTE', notePath: NOTES.structure,
      question: q('سه نکته هم‌سطح داری و ترتیبشان مهم نیست. بهترین ساختار چیست؟', [
        opt('paragraph', 'یک پاراگراف', false), opt('bullet', 'Bullet list', true), opt('order', 'فهرست شماره‌دار', false)
      ], 'Bullet برای چند نکته هم‌سطح و بدون ترتیب اجباری مناسب است.'),
      explain: 'Bullet چند ایده مستقل را از دل یک پاراگراف بیرون می‌کشد.',
      syntaxFacts: [{ token: '- ', meaning: 'شروع یک Bullet' }], demoName: 'Bullet list',
      demo: [
        { kind: 'syntax', text: '- ', meaning: 'خط تیره + فاصله یعنی Bullet' }, { kind: 'text', text: 'قبل از مطالعه سؤال بساز\n' },
        { kind: 'syntax', text: '- ', meaning: 'هر خط یک Bullet تازه' }, { kind: 'text', text: 'بدون نگاه جواب بده\n' },
        { kind: 'syntax', text: '- ', meaning: 'همان ساختار تکرار می‌شود' }, { kind: 'text', text: 'اشتباه را اصلاح کن' },
      ],
      task: 'سه Bullet درباره روش مطالعه خودت بنویس.',
      ghost: 'هر خط را با - و یک فاصله شروع کن…', hint: 'نمونه: - سؤال بساز',
    },
    {
      id: 'ordered', title: 'فهرست شماره‌دار؛ وقتی ترتیب مهم است', context: 'EXISTING_NOTE', notePath: NOTES.structure,
      question: q('برای یک فرایند سه‌مرحله‌ای که ترتیبش مهم است، کدام مناسب‌تر است؟', [
        opt('bullet', 'Bullet', false), opt('ordered', 'فهرست شماره‌دار', true), opt('quote', 'Quote', false)
      ], 'شماره‌ها نشان می‌دهند ترتیب انجام بخشی از معناست.'),
      explain: 'فهرست شماره‌دار یک فرایند را قابل اجرا و دنبال‌کردن می‌کند.',
      syntaxFacts: [{ token: '1. ', meaning: 'مرحله اول' }, { token: '2. ', meaning: 'مرحله بعد' }], demoName: 'Ordered list',
      demo: [
        { kind: 'syntax', text: '1. ', meaning: 'عدد + نقطه + فاصله' }, { kind: 'text', text: 'منبع را ببند\n' },
        { kind: 'syntax', text: '2. ', meaning: 'مرحله دوم' }, { kind: 'text', text: 'از حافظه جواب بده\n' },
        { kind: 'syntax', text: '3. ', meaning: 'مرحله سوم' }, { kind: 'text', text: 'جوابت را بررسی کن' },
      ],
      task: 'یک فرایند سه‌مرحله‌ای برای مرور یا خودآزمایی بنویس.',
      ghost: '1. ...\n2. ...\n3. ...', hint: 'هر خط: عدد، نقطه، فاصله، متن.',
    },
    {
      id: 'self-explain', title: 'Blockquote؛ توضیح با زبان خودت', context: 'EXISTING_NOTE', notePath: NOTES.retrieval,
      question: q('کدام کار بیشتر نشان می‌دهد مطلب را واقعاً فهمیده‌ای؟', [
        opt('copy', 'جمله منبع را عیناً کپی کنم', false), opt('own', 'با زبان خودم توضیح بدهم', true), opt('color', 'آن را Highlight کنم', false)
      ], 'وقتی با زبان خودت توضیح می‌دهی، باید رابطه میان ایده‌ها را دوباره بسازی.'),
      explain: 'Blockquote می‌تواند توضیح شخصی تو را از متن منبع جدا کند.',
      syntaxFacts: [{ token: '> ', meaning: 'شروع Quote' }], demoName: 'Blockquote',
      demo: [
        { kind: 'syntax', text: '> ', meaning: '> و فاصله یعنی Quote' },
        { kind: 'text', text: 'به زبان خودم: بازیابی فعال یعنی قبل از دیدن جواب، اول خودم تلاش کنم.' },
      ],
      task: 'یک جمله درباره یادگیری با زبان خودت داخل Blockquote بنویس.',
      ghost: '> به زبان خودم: ...', hint: 'خط را با > و یک فاصله شروع کن.',
    },
    {
      id: 'question-callout', title: 'Question Callout؛ یادداشت را به سؤال تبدیل کن', context: 'EXISTING_NOTE', notePath: NOTES.retrieval,
      question: q('برای مرور آینده کدام یادداشت مفیدتر است؟', [
        opt('answer', 'فقط جواب نهایی را ذخیره کنم', false), opt('question', 'سؤالی بسازم که مجبورم کند جواب را یادآوری کنم', true), opt('title', 'فقط عنوان موضوع را بنویسم', false)
      ], 'یک سؤال خوب Note را از انبار اطلاعات به ابزار تمرین تبدیل می‌کند.'),
      explain: 'Question Callout سؤال مرور را واضح و سریع‌پیدا می‌کند.',
      syntaxFacts: [{ token: '> [!question]', meaning: 'شروع Question Callout' }, { token: '> ', meaning: 'متن داخل Callout' }], demoName: 'Question Callout',
      demo: [
        { kind: 'syntax', text: '> ', meaning: '> یعنی این خط بخشی از Quote/Callout است', pause: 900 },
        { kind: 'syntax', text: '[!question]', meaning: '[!question] نوع Callout را «سؤال» می‌کند', pause: 1350 },
        { kind: 'pause', ms: 650 }, { kind: 'text', text: '\n' },
        { kind: 'syntax', text: '> ', meaning: 'هر خط محتوای Callout هم با > شروع می‌شود', pause: 950 },
        { kind: 'text', text: 'چرا بازیابی از حافظه می‌تواند مفید باشد؟', speed: 72 },
      ],
      task: 'یک Question Callout بساز و داخلش یک سؤال واقعی بنویس.',
      ghost: '> [!question]\n> سؤال خودت را اینجا بنویس…', hint: 'خط اول: > [!question]  |  خط دوم: > سؤال؟',
    },
    {
      id: 'spacing', title: 'Task؛ مرور را قابل پیگیری کن', context: 'EXISTING_NOTE', notePath: NOTES.spacing,
      question: q('برای یک مطلب مهم کدام برنامه مرور منطقی‌تر است؟', [
        opt('cram', 'همه مرورها را یک‌جا انجام بدهم', false), opt('space', 'مرورها را در زمان‌های جدا پخش کنم', true), opt('none', 'فقط یک بار بخوانم', false)
      ], 'مرورهای جدا از هم فرصت‌های تازه‌ای برای بازیابی ایجاد می‌کنند.'),
      explain: 'Checkbox یک مرور آینده را به کاری قابل دیدن تبدیل می‌کند.',
      syntaxFacts: [{ token: '- [ ] ', meaning: 'Task انجام‌نشده' }, { token: '- [x] ', meaning: 'Task انجام‌شده' }], demoName: 'Task list',
      demo: [
        { kind: 'syntax', text: '- [ ] ', meaning: '- [ ] یعنی یک Task باز' }, { kind: 'text', text: 'مرور اول\n' },
        { kind: 'syntax', text: '- [ ] ', meaning: 'Task بعدی' }, { kind: 'text', text: 'مرور دوم\n' },
        { kind: 'syntax', text: '- [ ] ', meaning: 'Task بعدی' }, { kind: 'text', text: 'خودآزمایی' },
      ],
      task: 'سه Task برای مرورهای آینده بساز.',
      ghost: '- [ ] مرور اول\n- [ ] ...\n- [ ] ...', hint: 'خط تیره، فاصله، [ ]، فاصله، متن.',
    },
    {
      id: 'table', title: 'Table؛ مقایسه را کنار هم ببین', context: 'EXISTING_NOTE', notePath: NOTES.spacing,
      question: q('برای مقایسه دو روش بر اساس چند معیار ثابت، کدام ساختار مناسب‌تر است؟', [
        opt('table', 'Table', true), opt('quote', 'Quote', false), opt('code', 'Code block', false)
      ], 'جدول وقتی مفید است که چند چیز را با معیارهای مشترک مقایسه کنی.'),
      explain: 'Table اطلاعات قابل مقایسه را در ستون‌های ثابت کنار هم می‌گذارد.',
      syntaxFacts: [{ token: '|', meaning: 'مرز ستون' }, { token: '---', meaning: 'ردیف جداکننده سربرگ' }], demoName: 'Table',
      demo: [
        { kind: 'syntax', text: '|', meaning: '| مرز ستون است', pause: 850 }, { kind: 'text', text: ' روش ' },
        { kind: 'syntax', text: '|', meaning: 'این | ستون دوم را شروع می‌کند', pause: 850 }, { kind: 'text', text: ' کار اصلی ' },
        { kind: 'syntax', text: '|', meaning: 'این | ردیف سربرگ را می‌بندد', pause: 850 }, { kind: 'text', text: '\n' },
        { kind: 'pause', ms: 650 },
        { kind: 'syntax', text: '|---|---|', meaning: 'خط --- زیر سربرگ به Markdown می‌گوید این ساختار یک جدول است', charPause: 190, pause: 1500 },
        { kind: 'text', text: '\n' }, { kind: 'pause', ms: 650 },
        { kind: 'syntax', text: '|', meaning: 'حالا یک ردیف داده می‌سازیم' }, { kind: 'text', text: ' بازخوانی ' }, { kind: 'syntax', text: '|', meaning: 'ستون بعدی' }, { kind: 'text', text: ' دوباره دیدن ' }, { kind: 'syntax', text: '|', meaning: 'پایان ردیف' },
        { kind: 'text', text: '\n' },
        { kind: 'syntax', text: '|', meaning: 'ردیف داده بعدی' }, { kind: 'text', text: ' بازیابی فعال ' }, { kind: 'syntax', text: '|', meaning: 'ستون بعدی' }, { kind: 'text', text: ' تلاش از حافظه ' }, { kind: 'syntax', text: '|', meaning: 'پایان جدول' },
      ],
      task: 'یک جدول دو ستونه با حداقل یک ردیف محتوایی بساز.',
      ghost: '| موضوع | توضیح |\n|---|---|\n| ... | ... |', hint: 'سه خط کافی است: سربرگ، ---، و یک ردیف.',
    },
    {
      id: 'links', title: 'Internal Link؛ ایده‌ها را تنها نگذار', context: 'EXISTING_NOTE', notePath: NOTES.links,
      question: q('اگر مفهوم جدیدی به چیزی که قبلاً می‌دانی مرتبط باشد، بهترین کار چیست؟', [
        opt('copy', 'همان متن را در دو Note کپی کنم', false), opt('link', 'ارتباط را با Internal Link ثبت کنم', true), opt('ignore', 'ارتباط را فقط در ذهن نگه دارم', false)
      ], 'لینک داخلی رابطه میان دو مفهوم را صریح و قابل برگشت می‌کند.'),
      explain: 'Internal Link با [[...]] یک مفهوم یا Note را به موضوع دیگر وصل می‌کند.',
      syntaxFacts: [{ token: '[[', meaning: 'شروع لینک داخلی' }, { token: ']]', meaning: 'پایان لینک داخلی' }], demoName: 'Internal Link',
      demo: [
        { kind: 'text', text: 'خواب می‌تواند با ' }, { kind: 'syntax', text: '[[', meaning: 'دو براکت مربع لینک را شروع می‌کنند' }, { kind: 'text', text: 'حافظه' }, { kind: 'syntax', text: ']]', meaning: 'دو براکت لینک را می‌بندند' }, { kind: 'text', text: ' مرتبط باشد.' },
      ],
      task: 'یک Internal Link به مفهومی که برایت معنی دارد بساز.',
      ghost: 'مثلاً: [[خواب]] یا [[حافظه کاری]]', hint: 'دو [ باز، نام مفهوم، دو ] بسته.',
    },
    {
      id: 'source-link', title: 'External Link؛ راه برگشت به منبع', context: 'EXISTING_NOTE', notePath: NOTES.links,
      question: q('کدام لینک بعداً قابل فهم‌تر است؟', [
        opt('raw', 'فقط https://…', false), opt('named', 'یک عنوان روشن همراه با لینک', true), opt('none', 'بدون لینک، فقط اسم منبع', false)
      ], 'عنوان توصیفی قبل از باز کردن لینک می‌گوید مقصد چیست.'),
      explain: 'External Link یک عنوان خوانا را به آدرس بیرونی وصل می‌کند.',
      syntaxFacts: [{ token: '[عنوان]', meaning: 'متنی که می‌بینی' }, { token: '(https://…)', meaning: 'آدرس مقصد' }], demoName: 'External Link',
      demo: [
        { kind: 'syntax', text: '[', meaning: '[ شروع عنوان لینک' }, { kind: 'text', text: 'راهنمای Obsidian' }, { kind: 'syntax', text: '](', meaning: ']( عنوان را به آدرس وصل می‌کند' }, { kind: 'text', text: 'https://help.obsidian.md' }, { kind: 'syntax', text: ')', meaning: ') لینک را می‌بندد' },
      ],
      task: 'یک لینک Markdown با عنوان روشن و آدرس https بساز.',
      ghost: '[عنوان منبع](https://...)', hint: 'فرمت: [عنوان](https://example.com)',
    },
    {
      id: 'footnote', title: 'Footnote؛ جزئیات را از مسیر خواندن کنار بزن', context: 'EXISTING_NOTE', notePath: NOTES.links,
      question: q('اگر توضیح منبع طولانی است و وسط متن مزاحم خواندن می‌شود، چه کار می‌کنی؟', [
        opt('delete', 'منبع را حذف کنم', false), opt('footnote', 'جزئیات را به Footnote ببرم', true), opt('bold', 'همه جزئیات را Bold کنم', false)
      ], 'Footnote متن اصلی را روان نگه می‌دارد و جزئیات را پایین صفحه حفظ می‌کند.'),
      explain: 'Footnote از یک نشانه در متن و یک تعریف هم‌نام پایین‌تر ساخته می‌شود.',
      syntaxFacts: [{ token: '[^1]', meaning: 'نشانه ارجاع' }, { token: '[^1]:', meaning: 'تعریف همان ارجاع' }], demoName: 'Footnote',
      demo: [
        { kind: 'text', text: 'مرور فاصله‌دار می‌تواند مفید باشد.' }, { kind: 'syntax', text: '[^1]', meaning: '[^1] نشانه ارجاع است' }, { kind: 'text', text: '\n\n' },
        { kind: 'syntax', text: '[^1]:', meaning: 'همان شناسه + : تعریف Footnote را شروع می‌کند' }, { kind: 'text', text: ' منبع یا توضیح کوتاه.' },
      ],
      task: 'یک Footnote با marker و تعریف هماهنگ بساز.',
      ghost: 'یک جمله.[^1]\n\n[^1]: توضیح منبع', hint: 'شناسه دو طرف باید یکی باشد؛ مثلاً هر دو 1.',
    },
    {
      id: 'code', title: 'Code؛ وقتی شکل دقیق مهم است', context: 'EXISTING_NOTE', notePath: NOTES.links,
      question: q('برای نمایش چیزی که شکل دقیقش مهم است—مثل یک دستور—چه قالبی مناسب‌تر است؟', [
        opt('code', 'Code formatting', true), opt('heading', 'Heading', false), opt('footnote', 'Footnote', false)
      ], 'Code formatting چیزی را که باید دقیقاً همان‌طور دیده شود از متن معمولی جدا می‌کند.'),
      explain: 'یک backtick برای Inline Code است؛ سه backtick یک Code Block می‌سازد.',
      syntaxFacts: [{ token: '`متن`', meaning: 'Inline Code' }, { token: '```', meaning: 'شروع/پایان Code Block' }], demoName: 'Code',
      demo: [
        { kind: 'text', text: 'تابع امروز: ' }, { kind: 'syntax', text: '`', meaning: 'یک backtick Inline Code را شروع می‌کند' }, { kind: 'text', text: 'print()' }, { kind: 'syntax', text: '`', meaning: 'backtick آن را می‌بندد' },
        { kind: 'text', text: '\n\n' }, { kind: 'syntax', text: '```python', meaning: 'سه backtick + python یک Code Block پایتون می‌سازد' }, { kind: 'text', text: '\nquestions = ["مرور", "بازیابی"]\nfor item in questions:\n    print(item)\n' }, { kind: 'syntax', text: '```', meaning: 'سه backtick Code Block را می‌بندد' },
      ],
      task: 'یک Inline Code و یک Code Block کوتاه پایتون بساز.',
      ghost: 'مثلاً `print()` و بعد یک بلوک ```python کوتاه…', hint: 'Inline: `print()`  |  Block: با ```python شروع کن و با ``` ببند.',
    },
    {
      id: 'final', title: 'حالا یک Note برای خودت بساز', context: 'CREATE_FINAL_NOTE', notePath: NOTES.final,
      question: q('اگر بخواهی Note برای مرور آینده واقعاً کاربردی باشد، بهتر است چه چیزی در آن باشد؟', [
        opt('copy', 'فقط متن منبع را کپی کنم', false), opt('active', 'ساختار، سؤال، کار مرور و ارتباط با موضوع دیگر', true), opt('design', 'فقط ظاهر زیبا و رنگ زیاد', false)
      ], 'در پایان چند ابزار را با هدف مشخص کنار هم می‌گذاری؛ نه برای تزئین، برای استفاده بعدی.'),
      explain: 'این بار نمونه کوچک است؛ انتخاب ترکیب ابزارها با توست.',
      syntaxFacts: [{ token: '##', meaning: 'ساختار' }, { token: '> [!question]', meaning: 'سؤال مرور' }, { token: '- [ ]', meaning: 'مرور آینده' }], demoName: 'کارت مرور',
      demo: [
        { kind: 'syntax', text: '##', meaning: 'یک بخش مشخص بساز' }, { kind: 'text', text: ' کارت مرور من\n\n' },
        { kind: 'syntax', text: '> [!question]', meaning: 'یک سؤال برای بازیابی' }, { kind: 'text', text: '\n> ...؟\n\n' },
        { kind: 'syntax', text: '- [ ] ', meaning: 'یک مرور آینده' }, { kind: 'text', text: 'مرور بعدی\n\n' },
        { kind: 'syntax', text: '[[', meaning: 'ارتباط با یک مفهوم' }, { kind: 'text', text: 'موضوع مرتبط' }, { kind: 'syntax', text: ']]', meaning: 'لینک تمام شد' },
      ],
      task: 'یک H2، یک Question Callout، یک Task و یک Internal Link از خودت بساز.',
      ghost: 'این بار از حافظه شروع کن؛ اگر گیر کردی «اگر گیر کردم» را بزن.',
      hint: 'H2 با ##، سؤال با > [!question]، Task با - [ ] و لینک با [[...]].',
      success: 'تمام شد؛ این Note را خودت ساختی و مسیرش را هم خودت پیدا کردی.',
    },
  ];
  const overview = {
    intro: 'قرار نیست Markdown را مثل یک سری علامت حفظ کنی. در این دوره از آن برای ساختن یادداشت‌هایی استفاده می‌کنیم که مرور، سؤال‌سازی و یادآوری را ساده‌تر کنند.',
    note: 'Note در Obsidian یک فایل Markdown واقعی است. هر چیزی که اینجا تمرین می‌کنی بعداً هم در Vault تو باقی می‌ماند و می‌توانی دوباره به آن برگردی.',
    headings: 'Headingها مثل تابلوهای راهنما داخل یک متن‌اند. با چند سطح عنوان، چشم خیلی سریع می‌فهمد هر بخش درباره چیست و کجا باید برگردد.',
    emphasis: 'Bold و Italic برای تأکید انتخابی‌اند. اگر فقط بخش‌های واقعاً مهم را مشخص کنی، مرور بعدی سریع‌تر و واضح‌تر می‌شود.',
    bullets: 'Bullet list چند نکته هم‌سطح را از یک پاراگراف شلوغ جدا می‌کند. وقتی ترتیب مهم نیست، Bullet معمولاً خواناتر است.',
    ordered: 'فهرست شماره‌دار وقتی به درد می‌خورد که ترتیب انجام مهم باشد؛ مثلاً مراحل یک روش مطالعه یا آزمایش.',
    'self-explain': 'Blockquote فقط برای نقل‌قول نیست؛ می‌توانی توضیح خودت را از متن منبع جدا کنی تا مشخص باشد چه چیزی را واقعاً با زبان خودت فهمیده‌ای.',
    'question-callout': 'Question Callout یک سؤال مرور را جلوی چشم نگه می‌دارد. به‌جای ذخیره‌کردن فقط جواب، یک فرصت برای بازیابی فعال می‌سازی.',
    spacing: 'Taskها کمک می‌کنند مرور آینده از یک تصمیم مبهم به یک کار قابل‌پیگیری تبدیل شود؛ مخصوصاً وقتی مرورها را در چند زمان جدا پخش می‌کنی.',
    table: 'Table برای مقایسه عالی است. وقتی چند روش یا مفهوم را با معیارهای یکسان کنار هم می‌گذاری، تفاوت‌ها خیلی سریع‌تر دیده می‌شوند.',
    links: 'Internal Link یعنی ثبت رابطه بین دو ایده. به‌جای اینکه یادداشت‌ها جزیره‌ای بمانند، می‌توانی مسیر رفت‌وبرگشت بین مفاهیم بسازی.',
    'source-link': 'External Link مسیر برگشت به منبع بیرونی را نگه می‌دارد. عنوان خوانا باعث می‌شود بعداً بدون بازکردن لینک هم بفهمی مقصد چیست.',
    footnote: 'Footnote جزئیات و منبع را نگه می‌دارد بدون اینکه متن اصلی شلوغ شود. یک نشانه کوتاه در متن به توضیح پایین‌تر وصل می‌شود.',
    code: 'Code formatting وقتی مفید است که شکل دقیق متن مهم باشد؛ مثل نام تابع، یک دستور یا چند خط کد پایتون که نباید مثل متن معمولی رندر شود.',
    final: 'در مرحله آخر چند ابزار را کنار هم می‌گذاری تا یک Note واقعاً قابل مرور بسازی: ساختار، سؤال، کار مرور و ارتباط با یک مفهوم دیگر.'
  };
  const checks = {
    intro: 'برای یادگیری فعال، کدام انتخاب بهتر است؟',
    note: 'تمرین‌های این دوره را کجا انجام می‌دهیم؟',
    headings: 'برای جدا کردن بخش‌های یک Note، کدام ابزار مناسب‌تر است؟',
    emphasis: 'برای برجسته‌کردن چند نکته محدود، کدام انتخاب بهتر است؟',
    bullets: 'وقتی چند نکته هم‌سطح داری و ترتیب مهم نیست، کدام مناسب‌تر است؟',
    ordered: 'وقتی ترتیب مراحل مهم است، کدام ساختار مناسب‌تر است؟',
    'self-explain': 'برای ثبت توضیح خودت جدا از متن منبع، کدام انتخاب بهتر است؟',
    'question-callout': 'برای ساختن یک سؤال واضح برای مرور آینده، کدام انتخاب بهتر است؟',
    spacing: 'برای ثبت مرورهای آینده به‌صورت قابل پیگیری، کدام ابزار مناسب‌تر است؟',
    table: 'برای مقایسه چند مورد با ستون‌های مشترک، کدام ساختار مناسب‌تر است؟',
    links: 'برای وصل کردن دو مفهوم داخل Vault، کدام انتخاب مناسب‌تر است؟',
    'source-link': 'برای نگه‌داشتن مسیر برگشت به یک منبع وب، کدام انتخاب بهتر است؟',
    footnote: 'برای نگه‌داشتن جزئیات منبع بدون شلوغ کردن متن اصلی، کدام ابزار مناسب‌تر است؟',
    code: 'برای نمایش دقیق کد پایتون بدون رندر شدن مثل متن معمولی، کدام قالب مناسب‌تر است؟',
    final: 'برای ساختن یک Note قابل مرور، کدام ترکیب مفیدتر است؟'
  };
  return lessons.map(lesson => {
    const correct = lesson.question.options.find(option => option.correct);
    const wrong = lesson.question.options.find(option => !option.correct);
    const options = lesson.question.options.filter(option => option === correct || option === wrong);
    return {
      ...lesson,
      overview: overview[lesson.id] || lesson.explain,
      question: { ...lesson.question, q: checks[lesson.id] || lesson.question.q, options },
      validate: text => validateLesson(lesson.id, text)
    };
  });
}

// ---- 41-git-course.js ----
function buildGitLessons() {
  const branch = 'team/mascot';
  const original = 'نام ربات · هنوز انتخاب نشده';
  const changed = 'نام ربات · جرقه';
  const file = 'README.md';
  const source = 'Source Control';
  const pulls = 'GitHub Pull Requests';
  const preview = (panel = source, head = 'main', lines = [original]) => ({ panel, head, lines });
  const scene = (view, prompt, area, action, wrong, hint, feedback) => ({
    ...view, prompt, area, action, wrong, hint, feedback,
  });
  const lesson = (id, title, overview, simulation, practice, correct, wrong, explanation) => ({
    id, title, overview, simulation, practice, questionOnly: true,
    question: {
      q: practice.check,
      options: (id === 'first-commit' || id === 'publish' || id === 'bring-home')
        ? [{ ...wrong, id: 'retry' }, { label: correct, id: 'right', correct: true }]
        : [{ label: correct, id: 'right', correct: true }, { ...wrong, id: 'retry' }],
      feedback: explanation,
    },
  });
  const retry = (label, feedback) => ({ label, feedback });
  return [
    lesson('open-git', 'مأموریت آزمایشگاه ربات‌ها', 'اسم ربات باشگاه را پیشنهاد بده و تغییرت را به تیم برسان. اول برای پوشهٔ تمرینی یک تاریخچه می‌سازیم.', [
      scene(preview('Explorer', '', [original]), 'در نوار سمت چپ، Source Control را باز کن.', 'rail', source,
        retry('Extensions', 'Extensions برای نصب افزونه‌هاست.'), 'آیکون شاخه در نوار سمت چپ را پیدا کن.', 'پنل Source Control باز شد.'),
      scene(preview(source, '', [original]), 'برای همین پوشه مخزن بساز.', 'panel', 'Initialize Repository',
        retry('Publish to GitHub', 'Publish to GitHub برای انتشار است. اول یک مخزن محلی بساز.'), 'پوشهٔ تمرینی را باز کرده‌ایم. روی Initialize Repository بزن.', 'Git حالا می‌تواند تغییرات این پوشه را ثبت کند.'),
    ], {
      steps: ['در VS Code با File → Open Folder پوشه‌ای خالی به اسم club-mascot باز کن.', 'در Explorer با New File فایل README.md را بساز. داخلش یک خط بنویس و آن را ذخیره کن.', 'در Source Control روی Initialize Repository بزن.'],
      sample: original, evidence: 'فایل README.md در بخش Changes دیده می‌شود.',
      check: 'فعلاً مخزن کجاست؟',
    }, 'روی همین رایانه', retry('روی GitHub', 'تا پروژه را منتشر نکنی، مخزن روی رایانهٔ خودت است.'), 'Git تاریخچه را روی رایانه نگه می‌دارد. GitHub جایی است که نسخهٔ مشترک را نگه می‌داریم.'),
    lesson('first-commit', 'اولین نسخه را ثبت کن', 'فایل را اول ببین، بعد برای ثبت انتخابش کن و در آخر یک پیام کوتاه بنویس.', [
      scene(preview(), 'فایل تازه را در Changes باز کن و نگاهش کن.', 'panel', file,
        retry('Commit', 'اول ببین چه فایلی قرار است ثبت شود.'), 'روی نام فایل در بخش Changes کلیک کن.', 'تغییر فایل در پنجرهٔ مقایسه باز شد.'),
      scene(preview(source, 'main', ['+ ' + original]), 'فقط README.md را برای ثبت انتخاب کن.', 'file-tools', '+ Stage Changes',
        retry('Discard Changes', 'Discard تغییر را دور می‌اندازد. می‌خواهیم این فایل را نگه داریم.'), 'علامت + کنار فایل را پیدا کن.', 'فایل به Staged Changes رفت.'),
      scene({ ...preview(source, 'main', ['+ ' + original]), group: 'Staged Changes', message: 'Add club README' },
        'پیام نمونه آماده است. نسخه را ثبت کن.', 'panel', 'Commit',
        retry('Push', 'اول نسخه‌ای را روی رایانه ثبت کن تا چیزی برای فرستادن داشته باشی.'), 'دکمهٔ Commit زیر پیام است.', 'نسخهٔ اول در تاریخچهٔ محلی ثبت شد.'),
    ], {
      steps: ['در Changes روی README.md بزن و محتوایش را ببین.', 'با + کنار فایل آن را به Staged Changes ببر.', 'بالای پنل، Add club README را بنویس و Commit را بزن.', 'بعد از ثبت، روی Publish to GitHub بزن، وارد حساب تمرینی‌ات شو و گزینهٔ Private را انتخاب کن. نام شاخهٔ اصلی در این درس main است. در صورت تفاوت، از منوی شاخهٔ Source Control با Rename Branch یکسانش کن و سپس منتشر کن.'],
      evidence: 'پیام Commit را در Source Control Graph می‌بینی و README.md در مخزن تمرینی GitHub هم هست.',
      check: 'خودِ دکمهٔ Commit چه کاری انجام می‌دهد؟',
    }, 'یک نسخه در تاریخچهٔ Git ثبت می‌کند', retry('فایل را به GitHub می‌فرستد', 'فرستادن نسخه به مخزن آنلاین در مرحلهٔ Publish یا Push انجام می‌شود.'), 'Commit یعنی ثبت یک نسخه. Publish یا Push آن را به مخزن آنلاین می‌فرستد.'),
    lesson('branch-out', 'برای پیشنهادت یک شاخه بساز', 'پیشنهاد اسم ربات را روی شاخهٔ خودت آماده کن تا نسخهٔ اصلی همان‌طور بماند.', [
      scene(preview(), 'نام شاخهٔ فعلی را در نوار پایین پیدا کن.', 'status', 'main',
        retry('Ln 1, Col 1', 'این نشانگر سطر و ستون فایل است.'), 'نام main در گوشهٔ پایین کنار آیکون شاخه است.', 'منوی شاخه‌ها باز شد.'),
      scene(preview(), 'از همین نسخه یک شاخهٔ جدید بساز.', 'picker', 'Create new branch…',
        retry('Checkout main', 'با انتخاب main در همان شاخه می‌مانی.'), 'گزینه‌ای را بزن که یک شاخهٔ تازه می‌سازد.', 'برای شاخهٔ تازه باید یک نام انتخاب کنی.'),
      scene({ ...preview(), pickerLabel: 'Branch name' }, 'نام شاخهٔ تمرینی را تأیید کن.', 'picker', branch,
        retry('Cancel', 'با Cancel شاخهٔ تازه ساخته نمی‌شود.'), 'نام team/mascot را برای این تمرین انتخاب کن.', 'حالا روی شاخهٔ team/mascot هستی.'),
      scene({ ...preview(source, branch, [original]), field: { label: 'نام ربات', expected: 'جرقه' } },
        'در یادداشت، اسم «جرقه» را بنویس و ذخیره کن.', 'editor', 'Save',
        retry('Close Editor', 'اول اسم را ذخیره کن تا Git بتواند تغییر را ببیند.'), '«جرقه» را در کادر بنویس و روی Save بزن.', 'README.md تغییر کرد. Git می‌تواند نسخهٔ جدید را ببیند.'),
    ], {
      steps: ['روی نام شاخه در نوار پایین بزن. Create new branch… را انتخاب کن.', 'team/mascot را بنویس، Enter بزن و نام شاخه را در پایین پنجره بررسی کن.', 'در README.md خط نام ربات را به متن نمونه تغییر بده و فایل را ذخیره کن.'],
      sample: changed, evidence: 'در نوار پایین team/mascot را می‌بینی و README.md در Changes ظاهر شده است.',
      check: 'نام شاخه در پایین VS Code چه چیزی را نشان می‌دهد؟',
    }, 'شاخه‌ای که الان روی آن کار می‌کنم', retry('شاخه‌ای که همیشه باید در آن تغییر بدهم', 'نام نوار پایین با جابه‌جایی بین شاخه‌ها عوض می‌شود.'), 'قبل از ویرایش یا ثبت، نوار پایین را نگاه کن و شاخهٔ فعلی را بخوان.'),
    lesson('publish', 'پیشنهاد را آنلاین کن', 'فرق نسخهٔ قدیمی و تازه را ببین. بعد تغییر را ثبت کن و شاخه‌ات را به GitHub بفرست.', [
      scene(preview(source, branch, [changed]), 'در Changes تفاوت فایل را باز کن.', 'panel', file,
        retry('Publish Branch', 'تغییر جدید هنوز ثبت نشده. اول تفاوت را مرور کن.'), 'روی README.md کلیک کن تا Diff باز شود.', 'سطر حذف‌شده با − و سطر اضافه‌شده با + نشان داده می‌شوند.'),
      scene(preview(source, branch, ['− ' + original, '+ ' + changed]), 'تغییر بررسی‌شده را برای ثبت انتخاب کن.', 'file-tools', '+ Stage Changes',
        retry('Discard Changes', 'اگر تغییر را دور بیندازی، پیشنهاد اسم «جرقه» حذف می‌شود.'), 'برای انتخاب تغییر، از علامت + کنار فایل استفاده کن.', 'تغییر در Staged Changes قرار گرفت.'),
      scene({ ...preview(source, branch, ['− ' + original, '+ ' + changed]), group: 'Staged Changes', message: 'Suggest robot name' },
        'تغییر را با پیام نمونه ثبت کن.', 'panel', 'Commit',
        retry('Sync Changes', 'اول Commit را بساز تا تغییر در تاریخچه قرار بگیرد.'), 'زیر پیام Suggest robot name روی Commit بزن.', 'پیشنهاد روی شاخهٔ خودت ثبت شد.'),
      scene({ ...preview(source, branch, [changed]), group: 'Outgoing changes' }, 'برای اولین بار این شاخه را به GitHub بفرست.', 'panel', 'Publish Branch',
        retry('Pull', 'Pull تغییرهای آنلاین را می‌گیرد. الان باید شاخهٔ خودت را بفرستی.'), 'به دنبال دکمهٔ Publish Branch بگرد.', 'حالا شاخهٔ پیشنهاد روی GitHub هم وجود دارد.'),
    ], {
      steps: ['روی README.md در Changes بزن و خط قدیمی و تازه را در Diff مقایسه کن.', 'فقط همین فایل را Stage کن و با پیام Suggest robot name یک Commit بساز.', 'روی Publish Branch بزن. اگر شاخه از قبل آنلاین است، از منوی … گزینهٔ Push را بزن.'],
      evidence: 'در فهرست شاخه‌های مخزن تمرینی GitHub، team/mascot را می‌بینی.',
      check: 'بعد از Publish Branch، تغییر روی کدام شاخه در GitHub است؟',
    }, 'روی team/mascot', retry('مستقیم روی main', 'انتشار شاخه، main را عوض نمی‌کند.'), 'شاخهٔ تمرینی آنلاین است. برای آوردن پیشنهاد به main، نوبت درخواست بازبینی است.'),
    lesson('ask-for-review', 'از هم‌تیمی‌ات بازبینی بخواه', 'Pull Request یا PR از تیم می‌خواهد تغییر شاخه‌ات را ببیند و دربارهٔ اضافه‌کردنش به نسخهٔ اصلی تصمیم بگیرد.', [
      scene(preview(source, branch, [changed]), 'نمای افزونهٔ GitHub را باز کن.', 'rail', pulls,
        retry('Explorer', 'Explorer فایل‌ها را نشان می‌دهد.'), 'نمای GitHub Pull Requests در نوار کناری است.', 'نمای درخواست‌های بازبینی باز شد.'),
      scene(preview(pulls, branch, [changed]), 'یک درخواست بازبینی تازه شروع کن.', 'panel', 'Create Pull Request',
        retry('Issues', 'Issue برای طرح یک کار یا مشکل است. اینجا می‌خواهیم تغییر آماده را برای بازبینی بفرستیم.'), 'در نمای GitHub Pull Requests، Create Pull Request را انتخاب کن.', 'حالا باید بگویی تغییر از کدام شاخه به کدام شاخه می‌رود.'),
      scene({ ...preview(pulls, branch, [changed]), group: 'Branches' }, 'مسیر درست پیشنهاد را انتخاب کن.', 'panel', 'team/mascot → main',
        retry('main → team/mascot', 'جهت برعکس است. main مقصد تغییر است.'), 'Compare شاخهٔ پیشنهاد و Base شاخهٔ مقصد است.', 'Compare روی team/mascot و Base روی main است.'),
      scene({ ...preview(pulls, branch, ['− ' + original, '+ ' + changed]), group: 'Files Changed', message: 'Suggest robot name' },
        'تغییر را مرور و درخواست را ثبت کن.', 'panel', 'Create',
        retry('Cancel', 'با بستن فرم، تیم هنوز درخواستی برای بازبینی ندارد.'), 'بعد از مرور تغییر و عنوان، Create را بزن.', 'درخواست باز شد. هم‌تیمی می‌تواند تغییر را ببیند.'),
    ], {
      steps: ['افزونهٔ GitHub Pull Requests and Issues از Microsoft را در VS Code نصب کن و در همان حساب تمرینی وارد شو.', 'در نمای GitHub Pull Requests روی Create Pull Request بزن. Base را main و Compare را team/mascot بگذار.', 'عنوان Suggest robot name را بنویس و Create را بزن. اگر از مرورگر استفاده می‌کنی، در مخزن تمرینی به Pull requests → New pull request برو.'],
      evidence: 'PR باز است. در Files changed فقط تغییر خط نام ربات دیده می‌شود.',
      check: 'در این PR، Base چه مفهومی دارد؟',
    }, 'شاخهٔ مقصد تغییر', retry('شاخه‌ای که پیشنهاد در آن ساخته شده', 'شاخه‌ای که پیشنهاد در آن ساخته شده Compare است.'), 'Base روی main است چون قرار است پیشنهاد بعد از بازبینی به نسخهٔ اصلی برسد.'),
    lesson('bring-home', 'نسخهٔ تیم را بگیر', 'هم‌تیمی‌ات تغییر را دیده و مسئول تمرین PR را ادغام کرده است. حالا نسخهٔ تازهٔ تیم را روی رایانه‌ات بیاور.', [
      scene(preview(source, branch, [changed]), 'از فهرست شاخه‌های نوار پایین، به شاخهٔ اصلی برگرد.', 'picker', 'Checkout main',
        retry('Stay on team/mascot', 'برای دیدن نتیجهٔ مشترک باید روی main بروی.'), 'شاخهٔ main را در فهرست انتخاب کن.', 'الان روی main محلی هستی. شاید هنوز نسخهٔ قبلی را ببینی.'),
      scene(preview(), 'منوی کارهای بیشتر Source Control را باز کن.', 'panel-heading', '…',
        retry('Commit', 'چیزی در رایانه تغییر نداده‌ای که نیاز به Commit داشته باشد.'), 'سه‌نقطهٔ بالای پنل Source Control را باز کن.', 'منوی Pull و Push باز شد.'),
      scene(preview(source), 'نسخهٔ تازهٔ تیم را از GitHub بگیر.', 'panel-menu', 'Pull',
        retry('Push', 'Push تغییرهای محلی را می‌فرستد. این بار می‌خواهیم نسخهٔ آنلاین را بگیریم.'), 'Pull یعنی گرفتن تغییرهای مخزن آنلاین در شاخهٔ فعلی.', 'نسخهٔ تازه وارد main شد.'),
      scene(preview(source, 'main', [changed]), 'نتیجهٔ مشترک را در فایل بررسی کن.', 'editor', changed,
        retry('بستن فایل', 'پیش از بستن فایل، اسم تازه را در متن پیدا کن.'), 'در README.md دنبال نام «جرقه» بگرد.', 'نام ربات در شاخهٔ اصلی هم «جرقه» است.'),
    ], {
      steps: ['هم‌تیمی در Files changed بررسی کند که فقط نام ربات عوض شده است. مسئول مخزن تمرینی می‌تواند در GitHub روی Merge pull request و سپس Confirm merge بزند.', 'در VS Code از نوار پایین شاخهٔ main را انتخاب کن. در Source Control منوی … و سپس Pull را بزن.', 'README.md را باز کن، اسم ربات را بخوان و با نسخهٔ داخل GitHub مقایسه کن.'],
      evidence: 'روی main هر دو نسخه، نام ربات «جرقه» است. اگر ادغام انجام نشده، نتیجه را در شبیه‌ساز تمرین کن.',
      check: 'چالش آخر. وقتی هم‌تیمی نسخهٔ اصلی را به‌روز کرده، برای گرفتنش چه می‌کنی؟',
    }, 'به main برمی‌گردم و Pull می‌زنم', retry('روی شاخهٔ پیشنهاد Push می‌زنم', 'Push نسخهٔ ما را می‌فرستد. برای دیدن نسخهٔ تازهٔ تیم، از main آنلاین دریافت کن.'), 'در گراف Source Control دنبال Commit تازه بگرد و نتیجه را در خود README.md بررسی کن.'),
  ];
}

const GIT_WORKBENCH_VIEWS = [
  ['Explorer', 'files'], ['Source Control', 'git-branch'],
  ['GitHub Pull Requests', 'git-pull-request'], ['Extensions', 'blocks'],
];

function workbenchIcon(parent, icon) {
  setIcon(parent.createSpan({ cls: 'mlg-icon', attr: { 'aria-hidden': 'true' } }), icon);
}

// The frame stays still while each scene introduces the parts the learner needs.
function renderGitPractice(coach, lesson) {
  const box = coach.card.createDiv({ cls: 'mlg-practice' });
  const guide = box.createEl('section', { cls: 'mlg-guide', attr: { dir: 'rtl', 'aria-label': 'راهنمای گام' } });
  const count = guide.createDiv({ cls: 'mlg-step-count' });
  const instruction = guide.createDiv();
  const live = guide.createEl('p', { cls: 'mlg-feedback', attr: { role: 'status' } });
  const tools = guide.createDiv({ cls: 'mlg-guide-actions' });
  const desk = box.createDiv({ cls: 'mlg-desk' });
  const listen = (element, event, handler) => coach.registerDomEvent(element, event, handler);
  let index = 0;
  let solved = coach.state.demoDone[lesson.id] === true;
  let replaying = false;

  function showScene(focus = false) {
    instruction.empty();
    tools.empty();
    desk.empty();
    if (solved && !replaying) {
      box.setAttribute('data-mode', 'review');
      count.setText('تمرین کلیکی انجام شد');
      const replay = tools.createEl('button', { cls: 'mlg-secondary', text: 'تکرار تمرین کلیکی', attr: { type: 'button' } });
      listen(replay, 'click', () => {
        replaying = true;
        index = 0;
        live.setText('');
        showScene(true);
      });
      if (focus) replay.focus();
      return;
    }
    const scene = lesson.simulation[index];
    const previous = lesson.simulation[index - 1];
    box.setAttribute('data-mode', 'practice');
    box.setAttribute('data-mlg-sequence', previous ? 'next' : 'entry');
    count.setText(`کلیک ${index + 1} از ${lesson.simulation.length}`);
    const prompt = instruction.createEl('h3', {
      cls: 'mlg-prompt', attr: { tabindex: '-1', 'data-mlg-reveal': 'prompt' },
    });
    // Isolate names copied from the workbench so Persian punctuation does not split them.
    const fragments = scene.prompt.split(/([A-Za-z][A-Za-z0-9._/-]*(?: [A-Za-z][A-Za-z0-9._/-]*)*)/);
    fragments.forEach((text, part) => {
      if (!text) return;
      if (part % 2) prompt.createEl('bdi', { cls: 'mlg-prompt-term', text, attr: { dir: 'ltr' } });
      else prompt.createSpan({ text });
    });
    const location = {
      rail: 'Activity Bar', panel: scene.panel, 'file-tools': scene.panel, 'panel-heading': scene.panel,
      'panel-menu': scene.panel, picker: 'Quick Pick', editor: 'Editor', status: 'Status Bar',
    }[scene.area];
    instruction.createSpan({ cls: 'mlg-guide-location', text: location, attr: { dir: 'ltr', 'data-mlg-reveal': 'rail' } });
    let field;
    let correctControl;
    let actionCount = 0;

    function choice(target, expected, { icon, compact = false, ...attributes } = {}) {
      const label = expected ? scene.action : scene.wrong.label;
      const button = target.createEl('button', {
        cls: 'mlg-choice',
        attr: { type: 'button', 'aria-label': label, 'data-mlg-reveal': actionCount++ ? 'next-control' : 'control', ...attributes },
      });
      if (icon) workbenchIcon(button, icon);
      if (compact) button.setAttribute('title', label);
      else button.createSpan({ cls: 'mlg-choice-text', text: label, attr: { dir: 'auto' } });
      if (expected) correctControl = button;
      listen(button, 'click', async () => {
        if (coach.isBusy) return;
        if (!expected) {
          live.setText(scene.wrong.feedback);
          live.setAttribute('data-result', 'retry');
          return;
        }
        if (field && field.value.trim() !== scene.field.expected) {
          live.setText('برای این مأموریت اسم «جرقه» را بنویس و دوباره Save را بزن.');
          live.setAttribute('data-result', 'retry');
          field.focus({ preventScroll: true });
          return;
        }
        live.setText(scene.feedback);
        live.setAttribute('data-result', 'ok');
        index += 1;
        if (index < lesson.simulation.length) { showScene(true); return; }
        replaying = false;
        if (solved) { showScene(true); return; }
        solved = true;
        await coach.finishPractice(lesson, scene.feedback);
      });
      return button;
    }

    const ui = desk.createDiv({ cls: 'mlg-window', attr: { dir: 'ltr', 'aria-label': 'شبیه‌ساز VS Code' } });
    const top = ui.createDiv({ cls: 'mlg-window-top' });
    const project = top.createDiv({ cls: 'mlg-project' });
    workbenchIcon(project, 'folder-open');
    project.createEl('strong', { text: 'club-mascot' });
    top.createSpan({ cls: 'mlg-lab-label', text: 'محیط تمرینی', attr: { dir: 'rtl' } });
    const rail = ui.createDiv({ cls: 'mlg-rail', attr: { role: 'group', 'aria-label': 'Activity Bar' } });
    const railIcons = rail.createDiv({ cls: 'mlg-rail-icons' });
    if (!previous) railIcons.setAttribute('data-mlg-reveal', 'rail');
    for (const [name, icon] of GIT_WORKBENCH_VIEWS) {
      if (scene.area === 'rail' && (name === scene.action || name === scene.wrong.label)) {
        choice(railIcons, name === scene.action, { icon, compact: true });
      } else {
        const tab = railIcons.createSpan({
          cls: 'mlg-rail-icon' + (scene.panel === name ? ' is-active' : ''),
          attr: { title: name, 'aria-hidden': 'true' },
        });
        workbenchIcon(tab, icon);
      }
    }

    const panel = ui.createDiv({ cls: 'mlg-panel', attr: { role: 'group', 'aria-label': scene.panel } });
    const heading = panel.createDiv({ cls: 'mlg-panel-heading' });
    heading.createEl('strong', { text: scene.panel });
    const body = panel.createDiv({ cls: 'mlg-panel-body' });
    if (!previous || previous.panel !== scene.panel || previous.group !== scene.group
      || previous.message !== scene.message || previous.area === 'panel-heading') {
      body.setAttribute('data-mlg-reveal', 'panel');
    }
    if (!previous || previous.panel !== scene.panel) heading.setAttribute('data-mlg-reveal', 'panel');
    if (scene.area === 'panel-heading') choice(heading, true, { icon: 'ellipsis', compact: true });
    if (scene.message) body.createDiv({ cls: 'mlg-message', text: scene.message });
    const committing = scene.action === 'Commit';
    if (committing) choice(body, true, { icon: 'check' });

    if (scene.panel === 'Explorer') {
      const folder = body.createDiv({ cls: 'mlg-group' });
      workbenchIcon(folder, 'chevron-down');
      folder.createEl('strong', { text: 'club-mascot' });
    } else if (scene.group || (scene.panel === 'Source Control' && scene.head)) {
      const group = body.createDiv({ cls: 'mlg-group' });
      workbenchIcon(group, 'chevron-down');
      group.createSpan({ text: scene.group || 'Changes' });
    }

    if (scene.panel === 'Explorer' || scene.area === 'file-tools' || committing
      || (scene.panel === 'Source Control' && scene.head && scene.area !== 'panel')) {
      const file = body.createDiv({ cls: 'mlg-file-row' });
      const name = file.createSpan({ cls: 'mlg-file-name' });
      workbenchIcon(name, 'file-text');
      name.createSpan({ text: 'README.md' });
      if (scene.area === 'file-tools') {
        const fileTools = file.createDiv({ cls: 'mlg-file-tools' });
        choice(fileTools, false, { icon: 'undo-2', compact: true });
        choice(fileTools, true, { icon: 'plus', compact: true });
      }
    }
    if (scene.area === 'panel') {
      if (!committing) choice(body, true, { icon: scene.action === 'README.md' ? 'file-text' : undefined });
      choice(body, false);
    }
    if (scene.area === 'panel-heading') choice(body, false);
    let menu;
    if (scene.area === 'panel-menu') {
      menu = body.createDiv({ cls: 'mlg-popup mlg-menu', attr: { 'data-mlg-reveal': 'panel' } });
      choice(menu, true, { icon: 'arrow-down' });
      choice(menu, false, { icon: 'arrow-up' });
    }

    const editor = ui.createDiv({ cls: 'mlg-editor', attr: { role: 'group', 'aria-label': 'Editor' } });
    const tabs = editor.createDiv({ cls: 'mlg-editor-tabs' });
    const tab = tabs.createSpan({ cls: 'mlg-tab' });
    const diff = scene.lines.some(line => /^([+−]) /.test(line));
    workbenchIcon(tab, diff ? 'git-compare' : 'file-text');
    tab.createSpan({ text: diff ? 'README.md · Diff' : 'README.md' });
    let picker;
    if (scene.area === 'picker') {
      picker = editor.createDiv({ cls: 'mlg-popup mlg-picker', attr: { 'data-mlg-reveal': 'panel' } });
      const search = picker.createDiv({ cls: 'mlg-picker-label' });
      workbenchIcon(search, 'git-branch');
      search.createSpan({ text: scene.pickerLabel || 'Select a branch' });
      choice(picker, true);
      choice(picker, false);
    }

    const editorBody = editor.createDiv({ cls: 'mlg-editor-body' });
    if (!previous || scene.lines.join('\n') !== previous.lines.join('\n') || scene.area === 'editor') {
      editorBody.setAttribute('data-mlg-reveal', 'editor');
    }

    if (diff) {
      const comparison = editorBody.createDiv({ cls: 'mlg-diff', attr: { 'aria-label': 'مقایسهٔ متن قبل و بعد' } });
      for (const [prefix, name, cls] of [
        ['−', 'Before', 'is-removed'], ['+', 'After', 'is-added'],
      ]) {
        const side = comparison.createDiv({ cls: 'mlg-diff-side' });
        side.createEl('strong', { text: name });
        const line = scene.lines.find(text => text.startsWith(prefix));
        const row = side.createDiv({ cls: 'mlg-line mlg-diff-row ' + (line ? cls : '') });
        if (line) row.createSpan({ cls: 'mlg-mark', text: prefix });
        row.createSpan({ text: line ? line.slice(2) : 'No tracked version', attr: { dir: 'auto' } });
      }
    } else {
      const header = editorBody.createDiv({ cls: 'mlg-line mlg-document-title' });
      header.createSpan({ cls: 'mlg-line-number', text: '1', attr: { 'aria-hidden': 'true' } });
      header.createSpan({ cls: 'mlg-mark', text: '#' });
      header.createSpan({ text: 'باشگاه رباتیک', attr: { dir: 'rtl' } });
      const row = editorBody.createDiv({ cls: 'mlg-line mlg-document-row' });
      row.createSpan({ cls: 'mlg-line-number', text: '2', attr: { 'aria-hidden': 'true' } });
      if (scene.field) {
        const label = row.createEl('label', { cls: 'mlg-field' });
        label.createSpan({ text: scene.field.label, attr: { dir: 'rtl' } });
        field = label.createEl('input', { attr: {
          type: 'text', dir: 'rtl', maxlength: '32', autocomplete: 'off', 'data-mlg-reveal': 'control',
        } });
      } else if (scene.area === 'editor') choice(row, true);
      else row.createSpan({ text: scene.lines[0], attr: { dir: 'auto' } });
      if (scene.area === 'editor') {
        const actions = editorBody.createDiv({ cls: 'mlg-editor-actions' });
        if (field) choice(actions, true, { icon: 'save' });
        choice(actions, false, { icon: 'x' });
      }
    }

    const status = ui.createDiv({ cls: 'mlg-status', attr: { role: 'group', 'aria-label': 'Status Bar' } });
    const branch = status.createDiv({ cls: 'mlg-status-branch' });
    const column = status.createDiv({ cls: 'mlg-status-column' });
    if (!previous || previous.head !== scene.head) branch.setAttribute('data-mlg-reveal', 'status');
    if (!previous) column.setAttribute('data-mlg-reveal', 'status');
    if (scene.area === 'status') {
      choice(branch, true, { icon: 'git-branch' });
      choice(column, false);
    } else {
      if (scene.head) {
        workbenchIcon(branch, 'git-branch');
        branch.createSpan({ text: scene.head });
      }
      column.createSpan({ text: 'Ln 2, Col 1' });
    }
    column.createSpan({ cls: 'mlg-language', text: 'Markdown' });

    const attention = { rail: railIcons, panel: body, 'file-tools': body, 'panel-heading': heading,
      'panel-menu': menu, picker, editor: editorBody, status: branch }[scene.area];
    attention.setAttribute('data-mlg-attention', '');
    const help = tools.createEl('button', {
      cls: 'mlg-secondary', text: 'راهنمای این کلیک', attr: { type: 'button', 'data-mlg-reveal': 'help' },
    });
    listen(help, 'click', () => {
      live.setAttribute('data-result', 'hint');
      live.setText(scene.hint);
      let target = correctControl;
      if (field && field.value.trim() !== scene.field.expected) target = field;
      target?.setAttribute('data-mlg-hinted', '');
    });
    if (focus) prompt.focus({ preventScroll: true });
  }

  showScene();
  const details = coach.card.createEl('details', { cls: 'mlg-real' });
  details.createEl('summary', { text: 'همین کار را در VS Code انجام بده' });
  const list = details.createEl('ol');
  for (const step of lesson.practice.steps) list.createEl('li', { text: step });
  if (lesson.practice.sample) details.createEl('pre', { text: lesson.practice.sample });
  const evidence = details.createEl('p');
  evidence.createEl('strong', { text: 'نشانهٔ موفقیت' });
  evidence.createSpan({ text: lesson.practice.evidence });
}
// ---- 42-git-terminal-course.js ----
function buildGitTerminalLessons() {
  const step = (command, task, output, aliases = []) => ({ command, task, output, aliases });
  const lesson = (id, title, overview, simulation, setup, evidence, q, choices, correct, feedback) => ({
    id, title, overview, simulation, setup, evidence, questionOnly: true,
    question: {
      q,
      options: choices.map((label, index) => ({
        id: String(index), label, correct: index === correct,
        feedback: index === correct ? feedback : 'خروجی آخر را دوباره بخوان. ' + feedback,
      })),
      feedback,
    },
  });
  return [
    lesson('init', 'اولین مخزن را بساز', 'باشگاه مدرسه یک برنامهٔ جلسه می‌خواهد. پوشهٔ تمرینی club-terminal را در نظر بگیر. README.md اولین فایل آن است.', [
      step('git init -b main', 'تاریخچهٔ همین پوشه را با شاخهٔ main بساز. از init و گزینهٔ -b استفاده کن.', 'Initialized empty Git repository in club-terminal/.git/'),
      step('git status --short', 'با status و گزینهٔ کوتاه، فایل‌های ثبت‌نشده را پیدا کن.', '?? README.md', ['git status -s']),
    ], [
      'در VS Code یک پوشهٔ خالی به اسم club-terminal باز کن. در آن README.md را بساز، یک عنوان بنویس و ذخیره کن.',
      'ترمینال داخلی VS Code را با Terminal → New Terminal باز کن. اگر Git روی دستگاه نصب نشده، ابتدا آن را نصب کن. برای git init -b به Git 2.28 یا جدیدتر نیاز داری.',
    ], 'خروجی ?? کنار README.md نشان می‌دهد Git فایل جدید را دیده است.', 'علامت ?? چه می‌گوید؟',
    ['فایل قبلاً Commit شده است', 'فایل هنوز تحت پیگیری Git نیست'], 1, '?? یعنی فایل تازه است و هنوز برای ثبت انتخاب نشده.'),
    lesson('stage', 'انتخاب کن چه چیزی ثبت شود', 'دو فایل داریم. README.md آماده است و draft.txt برای فکرهای خام است. فقط فایل آماده را انتخاب کن.', [
      step('git add README.md', 'با add فقط README.md را انتخاب کن.', ''),
      step('git diff --staged', 'تغییرهایی را ببین که در Commit بعدی ثبت می‌شوند.', 'diff --git a/README.md b/README.md\nnew file mode 100644\n@@ -0,0 +1 @@\n+# School club', ['git diff --cached']),
      step('git rm --cached -- README.md', 'برای تمرین، فایل تازه را از فهرست ثبت بردار. چون هنوز اولین Commit را نداریم، از rm با --cached استفاده کن.', "rm 'README.md'"),
      step('git add README.md', 'فایل را دوباره برای ثبت انتخاب کن.', ''),
      step('git status --short', 'مطمئن شو فقط README.md برای Commit آماده است.', 'A  README.md\n?? draft.txt', ['git status -s']),
    ], [
      'یک فایل تمرینی draft.txt هم بساز. مرحلهٔ برداشتن از Stage فقط روی فایل جدید و دستکاری‌نشدهٔ همین تمرین است.',
      'گزینهٔ --cached فایل را از Stage کنار می‌گذارد و فایل را روی دیسک نگه می‌دارد. دقت کن همین گزینه در دستور باشد.',
    ], 'README.md در Stage است و draft.txt هنوز با ?? دیده می‌شود.', 'کدام فایل در Commit بعدی ثبت می‌شود؟',
    ['فقط README.md', 'هر دو فایل'], 0, 'Commit فقط محتویات Stage را ثبت می‌کند. draft.txt هنوز انتخاب نشده است.'),
    lesson('commit', 'یک ایستگاه در تاریخچه ثبت کن', 'Commit مثل یک نقطهٔ مشخص در تاریخچه است. با یک پیام کوتاه بگو چه چیزی اضافه کردی.', [
      step('git commit -m "Add README"', 'با commit و گزینهٔ -m نسخه‌ای با پیام Add README ثبت کن.', '[main (root-commit) 13ac02f] Add README\n 1 file changed, 1 insertion(+)', ["git commit -m 'Add README'"]),
      step('git log --oneline -1', 'فقط تازه‌ترین Commit را در یک خط نشان بده.', '13ac02f Add README', ['git log -1 --oneline']),
    ], [
      'اگر Git هویت Commit را خواست، فقط در همین پوشه نام club-student و نشانی student@example.invalid یا مقادیر حساب تمرینی مدرس را تنظیم کن.',
      'برای تنظیم جداگانهٔ همین مخزن از git config user.name "club-student" و git config user.email "student@example.invalid" استفاده کن.',
    ], 'در log پیام Add README را می‌بینی. شناسهٔ واقعی Commit روی رایانهٔ تو فرق دارد.', 'این Commit الان کجاست؟',
    ['خودکار به GitHub رسیده است', 'در تاریخچهٔ همین مخزن محلی ثبت شده است'], 1, 'Git نسخه را ابتدا محلی ثبت می‌کند. ارسال به GitHub مرحلهٔ جداگانه است.'),
    lesson('branch', 'پیشنهادت را روی یک شاخه آماده کن', 'می‌خواهیم برنامهٔ جلسه را اضافه کنیم. تا زمان بازبینی، شاخهٔ اصلی به همان شکل قبلی می‌ماند.', [
      step('git switch -c feature/announcements', 'یک شاخهٔ تازه به اسم feature/announcements بساز و به آن برو.', "Switched to a new branch 'feature/announcements'"),
      step('git branch --show-current', 'نام شاخهٔ فعلی را بررسی کن.', 'feature/announcements'),
      step('git add agenda.md', 'بعد از ساخت فایل جلسه، فقط agenda.md را برای ثبت انتخاب کن.', ''),
      step('git commit -m "Add club agenda"', 'پیشنهاد را با پیام Add club agenda ثبت کن.', '[feature/announcements 5c33e1a] Add club agenda\n 1 file changed, 1 insertion(+)', ["git commit -m 'Add club agenda'"]),
    ], [
      'بعد از ساخت شاخه، agenda.md را در ویرایشگر VS Code بساز. یک خط برای موضوع جلسه بنویس و فایل را ذخیره کن.',
      'draft.txt را به‌عنوان یادداشت ثبت‌نشده نگه دار. با نام فایل مشخص Stage کن.',
    ], 'نام شاخه feature/announcements است و Commit برنامهٔ جلسه روی آن دیده می‌شود.', 'چرا اول نام شاخه را بررسی می‌کنیم؟',
    ['تا مطمئن شویم پیشنهاد را روی شاخهٔ تمرینی ثبت می‌کنیم', 'چون دستور branch خودش فایل را ثبت می‌کند'], 0, 'نام شاخه نشان می‌دهد Commit بعدی روی کدام مسیر ثبت می‌شود.'),
    lesson('remote', 'GitHub را به مخزن وصل کن', 'Git مخزن محلی‌ات را مدیریت می‌کند. برای ساخت مخزن خصوصی و رسیدگی به PR در ترمینال از GitHub CLI یا gh استفاده می‌کنیم.', [
      step('gh auth login --web --git-protocol https', 'ورود حساب تمرینی را در مرورگر آغاز کن و HTTPS را برای Git انتخاب کن.', '✓ Browser authorization completed.'),
      step('gh auth status', 'بررسی کن با حساب درست وارد شده‌ای.', 'github.com\n  ✓ Logged in to github.com account practice-student'),
      step('gh auth setup-git', 'Git را برای استفاده از ورود gh روی HTTPS آماده کن.', ''),
      step('git switch main', 'قبل از انتشار اولیه به main برگرد.', "Switched to branch 'main'"),
      step('gh repo create club-terminal --private --source=. --remote=origin --push', 'مخزن تمرینی را خصوصی بساز، همتای راه دور را origin بنام و main را بفرست.', '✓ Created private repository practice-student/club-terminal\n✓ Pushed commits to origin'),
      step('git remote -v', 'آدرس مقصدهای خواندن و نوشتن را بررسی کن.', 'origin  https://github.com/practice-student/club-terminal.git (fetch)\norigin  https://github.com/practice-student/club-terminal.git (push)'),
    ], [
      'برای تمرین واقعی gh را نصب کن. با حساب تمرینی خودت در مرورگر وارد شو. شبیه‌ساز فقط خروجی نمونه نشان می‌دهد و جایی برای وارد کردن رمز یا کد ورود ندارد.',
      'اگر club-terminal در حساب تمرینی‌ات قبلاً وجود دارد، نام تازه‌ای انتخاب کن. پوشه را بررسی کن و فقط مخزن تمرینی خودت را خصوصی منتشر کن.',
    ], 'git remote -v آدرس همان مخزن تمرینی را نشان می‌دهد و شاخهٔ main در GitHub دیده می‌شود.', 'origin چیست؟',
    ['نام پیش‌فرض یک نشانی راه دور در تنظیمات Git', 'نام دیگری برای شاخهٔ main'], 0, 'origin نامی است که به آدرس یک مخزن راه دور داده‌ایم. نام شاخه همچنان main است.'),
    lesson('pr', 'شاخه را بفرست و بازبینی بخواه', 'حالا هم‌تیمی باید پیشنهاد جلسه را ببیند. شاخه را بفرست و برای آن Pull Request باز کن.', [
      step('git switch feature/announcements', 'به شاخهٔ پیشنهاد برگرد.', "Switched to branch 'feature/announcements'"),
      step('git push -u origin feature/announcements', 'شاخه را بفرست و ارتباط آن را با شاخهٔ آنلاین ثبت کن.', " * [new branch] feature/announcements -> feature/announcements\nbranch 'feature/announcements' set up to track 'origin/feature/announcements'."),
      step('gh pr create --base main --head feature/announcements --title "Add club agenda" --body "Adds the first club meeting agenda."', 'درخواست را از شاخهٔ پیشنهاد به main باز کن. عنوان Add club agenda و متن Adds the first club meeting agenda. را قرار بده.', 'https://github.com/practice-student/club-terminal/pull/1', ["gh pr create --base main --head feature/announcements --title 'Add club agenda' --body 'Adds the first club meeting agenda.'"]),
      step('gh pr diff', 'به هم‌تیمی نشان بده دقیقاً چه فایلی در درخواست تغییر کرده است.', 'diff --git a/agenda.md b/agenda.md\nnew file mode 100644\n@@ -0,0 +1 @@\n+# First club meeting'),
    ], [
      'صاحب مخزن می‌تواند فایل‌های PR را روی همان صفحه با هم‌تیمی مرور کند. اگر از حساب هم‌تیمی استفاده می‌کنید، او باید دسترسی به مخزن خصوصی داشته باشد.',
      'پس از تأیید هم‌تیمی، صاحب مخزن تمرینی می‌تواند از همان شاخه gh pr merge --merge را اجرا کند. اگر مخزن Merge commit را اجازه نمی‌دهد، روش ادغام مجاز را از نمای GitHub انتخاب کند.',
    ], 'PR باز است و diff فقط agenda.md را نشان می‌دهد. برای مأموریت بعد، درخواست باید ادغام شده باشد.', 'در این درخواست، Base کدام شاخه است؟',
    ['feature/announcements', 'main'], 1, 'Base جایی است که پیشنهاد بعد از ادغام وارد آن می‌شود. Head شاخهٔ پیشنهاد است.'),
    lesson('sync', 'نسخهٔ مشترک را بگیر', 'درخواست ادغام شد. اول ببین روی GitHub چه عوض شده، بعد main محلی را به‌روز کن.', [
      step('git switch main', 'به شاخهٔ اصلی برگرد.', "Switched to branch 'main'"),
      step('git fetch origin', 'اطلاعات تازهٔ GitHub را بگیر و فعلاً فایل‌های محلی را دست نزن.', '   13ac02f..8210def  main -> origin/main'),
      step('git diff main..origin/main -- agenda.md', 'با diff ببین نسخهٔ آنلاین چه چیزی به agenda.md اضافه کرده است.', 'diff --git a/agenda.md b/agenda.md\nnew file mode 100644\n@@ -0,0 +1 @@\n+# First club meeting'),
      step('git pull --ff-only origin main', 'main را تا نسخهٔ آنلاین جلو ببر. اگر تاریخچه‌ها واگرا باشند، این گزینه عملیات را متوقف می‌کند.', 'Updating 13ac02f..8210def\nFast-forward\n agenda.md | 1 +'),
      step('git log --oneline -3', 'سه Commit اخیر را ببین و دنبال ثبت برنامه بگرد.', "8210def Merge pull request #1 from feature/announcements\n5c33e1a Add club agenda\n13ac02f Add README", ['git log -3 --oneline']),
    ], [
      'این تمرین را پس از ادغام PR انجام بده. اگر pull اعلام کرد شاخه‌ها واگرا شده‌اند، اول log را با مدرس مرور کن.',
      'در پایان agenda.md را در ویرایشگر هم باز کن. اگر مدرس از Squash استفاده کرده، پیام‌های log با نمونه فرق دارند.',
    ], 'agenda.md در main محلی وجود دارد و با نسخهٔ روی GitHub یکی است.', 'پس از fetch و پیش از pull، چه چیزی به‌روز شده است؟',
    ['اطلاعات شاخهٔ آنلاین origin/main', 'خود شاخهٔ محلی main و فایل‌های آن'], 0, 'fetch آدرس‌های پیگیری از راه دور را به‌روزرسانی می‌کند. pull می‌تواند شاخه و فایل‌های محلی را هم جلو ببرد.'),
    lesson('conflict', 'تعارض را با کمک Git حل کن', 'دو گروه برای یک جلسه دو اتاق متفاوت نوشته‌اند. در یک مخزن آزمایشگاهی جدا، تفاوت را می‌بینیم و یک نسخهٔ مشترک انتخاب می‌کنیم.', [
      step('git merge lab/room-choice', 'از شاخهٔ main، پیشنهاد گروه دوم را ادغام کن.', 'Auto-merging room.txt\nCONFLICT (content): Merge conflict in room.txt\nAutomatic merge failed; fix conflicts and then commit the result.'),
      step('git status --short', 'فایل درست‌نشده را پیدا کن.', 'UU room.txt', ['git status -s']),
      step('git diff -- room.txt', 'دو پیشنهاد و خطوط نشانهٔ تعارض را ببین.', '<<<<<<< HEAD\nRoom A\n=======\nRoom B\n>>>>>>> lab/room-choice', ['git diff room.txt']),
      step('git add room.txt', 'پس از انتخاب Room B و پاک‌کردن نشانه‌ها، فایل حل‌شده را برای ثبت انتخاب کن.', ''),
      step('git commit -m "Resolve room choice"', 'نتیجهٔ مشترک را با پیام Resolve room choice ثبت کن.', '[main 4ee614b] Resolve room choice', ["git commit -m 'Resolve room choice'"]),
    ], [
      'مخزن جداگانه و قابل‌حذف conflict-lab بساز، git init -b main را اجرا کن و هویت Commit این مخزن را هم تنظیم کن. در room.txt بنویس Room TBD و پس از git add room.txt آن را Commit کن.',
      'شاخهٔ lab/room-choice را بساز. خط فایل را به Room B تغییر بده، Stage و Commit کن. به main برگرد، همان خط را به Room A تغییر بده، Stage و Commit کن.',
      'پس از دیدن تعارض، در ویرایشگر فقط Room B را نگه دار، همهٔ نشانه‌های تعارض را بردار و ذخیره کن. سپس add و commit را اجرا کن. برای لغو ادغامِ در حال اجرا، پیش از Commit از git merge --abort استفاده کن.',
    ], 'پس از Commit، git status --short باید خالی باشد و در room.txt فقط Room B بماند.', 'علامت UU یعنی چه؟',
    ['فایل از مخزن آنلاین حذف شده است', 'این فایل هنوز تعارض حل‌نشده دارد'], 1, 'Git هنوز نمی‌داند کدام متن نتیجهٔ مشترک است. نتیجه را در ویرایشگر بساز و بعد Stage کن.'),
    lesson('recover', 'بین کنار گذاشتن تغییر و برگشت Commit فرق بگذار', 'در شاخه‌ای تمرینی، نوع اشتباه تعیین می‌کند از چه دستوری استفاده کنیم. اول خروجی را ببین.', [
      step('git status --short', 'وضعیت فایل تمرینی را بررسی کن.', 'M  README.md', ['git status -s']),
      step('git restore --staged -- README.md', 'فایل را از Stage بیرون بیاور و تغییرش را روی دیسک نگه دار.', '', ['git restore --staged README.md']),
      step('git diff -- README.md', 'بررسی کن تغییر هنوز در فایل باقی مانده است.', 'diff --git a/README.md b/README.md\n@@ -1 +1 @@\n-# School club\n+# School club draft', ['git diff README.md']),
    ], [
      'در یک مخزن تمرینی با دست‌کم یک Commit، README.md را ویرایش و Stage کن. دستورهای شبیه‌ساز را اجرا کن و تغییر را با diff ببین.',
      'اگر قرار است Commit قبلیِ یک شاخهٔ مشترک برگردد، برای تمرین ساده ابتدا شناسهٔ یک Commit معمولی را با git log --oneline پیدا کن. پس از بررسی با مدرس، git revert <commit-hash> یک Commit تازه می‌سازد.',
    ], 'بعد از restore --staged، تغییر هنوز در diff دیده می‌شود. با revert، نسخهٔ قبلی در تاریخچه می‌ماند.', 'برای برگرداندن یک Commit معمولی که تیم استفاده کرده چه می‌کنی؟',
    ['با git revert یک Commit تازه می‌سازم', 'با git restore --staged تاریخچهٔ مشترک را عوض می‌کنم'], 0, 'revert تغییر معکوس را در یک Commit تازه ثبت می‌کند. restore --staged فقط انتخاب‌های Commit بعدی را تغییر می‌دهد.'),
  ];
}

function renderGitTerminalPractice(coach, lesson) {
  const box = coach.card.createDiv({ cls: 'mlt-practice' });
  const title = box.createDiv({ cls: 'mlg-heading' });
  title.createEl('strong', { text: 'ترمینال تمرینی' });
  const count = title.createSpan();
  const live = box.createEl('p', { cls: 'mlg-feedback', attr: { role: 'status' } });
  const stage = box.createDiv();
  const listen = (element, event, handler) => coach.registerDomEvent(element, event, handler);
  let index = 0;

  function showResult(focus = false) {
    count.setText('انجام شد');
    stage.empty();
    stage.createEl('pre', { cls: 'mlt-transcript', attr: { dir: 'ltr', tabindex: '0' } });
    const replay = stage.createEl('button', { text: 'تکرار تمرین ترمینال', attr: { type: 'button' } });
    listen(replay, 'click', () => {
      index = 0;
      live.setText('');
      showTerminal(true);
    });
    if (focus) replay.focus();
  }

  function showTerminal(focus = false) {
    stage.empty();
    const terminal = stage.createDiv({ cls: 'mlt-terminal', attr: { dir: 'ltr' } });
    terminal.createDiv({ cls: 'mlt-name', text: 'Git Lab · Practice shell' });
    const output = terminal.createEl('pre', {
      cls: 'mlt-output', attr: { tabindex: '0', role: 'log', 'aria-label': 'خروجی ترمینال تمرینی' },
    });
    const form = terminal.createEl('form', { cls: 'mlt-command' });
    form.createSpan({ text: '$', attr: { 'aria-hidden': 'true' } });
    const field = form.createEl('input', { attr: {
      type: 'text', 'aria-label': 'دستور تمرینی Git', maxlength: '280', autocomplete: 'off',
      spellcheck: 'false', autocapitalize: 'off',
    } });
    form.createEl('button', { text: 'اجرا', attr: { type: 'submit' } });
    const prompt = stage.createEl('p', { cls: 'mlt-prompt' });
    const hint = stage.createEl('button', { cls: 'mlg-secondary', text: 'دیدن دستور این قدم', attr: { type: 'button' } });
    const help = stage.createEl('code', { cls: 'mlt-hint', attr: { dir: 'ltr' } });
    help.hidden = true;

    const refresh = () => {
      count.setText(`${index + 1} از ${lesson.simulation.length} دستور`);
      prompt.setText(lesson.simulation[index].task);
      help.hidden = true;
    };
    listen(hint, 'click', () => {
      help.setText(lesson.simulation[index].command);
      help.hidden = false;
      field.focus();
    });
    listen(form, 'submit', async event => {
      event.preventDefault();
      if (coach.isBusy) return;
      const typed = field.value.trim().replace(/\s+/g, ' ');
      if (!typed) { field.focus(); return; }
      const step = lesson.simulation[index];
      if (typed !== step.command && !step.aliases.includes(typed)) {
        live.setAttribute('data-result', 'retry');
        live.setText('این دستور برای این قدم جواب نمی‌دهد. پیام تمرین را بخوان یا نمونهٔ دستور را ببین.');
        field.focus();
        return;
      }
      const log = `$ ${typed}\n${step.output}`.trimEnd();
      output.setText(output.textContent ? `${output.textContent}\n\n${log}` : log);
      output.scrollTop = output.scrollHeight;
      field.value = '';
      index += 1;
      live.setAttribute('data-result', 'ok');
      const done = index === lesson.simulation.length;
      live.setText(done ? 'تمرین کامل شد. خروجی را مرور کن و به سؤال جواب بده.' : 'دستور درست بود. یک قدم جلوتر رفتی.');
      if (done) {
        field.disabled = true;
        form.querySelector('button').disabled = true;
        hint.hidden = true;
        help.hidden = true;
        prompt.setText('خروجی‌ها را مرور کن.');
        if (coach.state.demoDone[lesson.id]) {
          count.setText('انجام شد');
          const replay = stage.createEl('button', { text: 'تکرار تمرین ترمینال', attr: { type: 'button' } });
          listen(replay, 'click', () => { index = 0; showTerminal(true); });
          replay.focus();
        } else await coach.finishPractice(lesson, live.textContent, output.textContent);
      } else {
        refresh();
        field.focus();
      }
    });
    refresh();
    if (focus) field.focus();
  }

  if (coach.state.demoDone[lesson.id]) showResult();
  else showTerminal();

  const details = coach.card.createEl('details', { cls: 'mlg-real' });
  details.createEl('summary', { text: 'تمرین همین مرحله در ترمینال واقعی' });
  const list = details.createEl('ol');
  for (const step of lesson.setup) list.createEl('li', { text: step });
  const commands = details.createEl('ol', { cls: 'mlt-real-commands' });
  for (const step of lesson.simulation) {
    const item = commands.createEl('li');
    item.createEl('p', { text: step.task });
    item.createEl('code', { attr: { dir: 'ltr' }, text: step.command });
  }
  const evidence = details.createEl('p');
  evidence.createEl('strong', { text: 'نشانهٔ موفقیت' });
  evidence.createSpan({ text: lesson.evidence });
}
// ---- 50-course-files.js ----
async function ensureSeedNotes(app, folderPath = COURSE_FOLDER, alive = () => true) {
  let folder = app.vault.getAbstractFileByPath(folderPath);
  if (!(folder instanceof TFolder)) {
    if (!alive()) return {};
    try { await app.vault.createFolder(folderPath); } catch (err) { if (!(app.vault.getAbstractFileByPath(folderPath) instanceof TFolder)) throw err; }
    folder = app.vault.getAbstractFileByPath(folderPath);
  }
  const bindings = {};
  const seeds = [
    [NOTES.retrieval, 'بازیابی فعال'], [NOTES.spacing, 'مرور فاصله‌دار'], [NOTES.links, 'اتصال مفاهیم']
  ];
  for (const [canonical, title] of seeds) {
    if (!alive()) break;
    const expectedBase = canonical.split('/').pop().replace(/\.md$/i, '');
    let existing = findFlexibleFile(app, expectedBase, folderPath);
    if (!existing) {
      const path = `${folderPath}/${expectedBase}.md`;
      try { existing = await app.vault.create(path, `${title}\n\n`); } catch (err) { existing = app.vault.getAbstractFileByPath(path); if (!(existing instanceof TFile)) throw err; }
    }
    if (existing instanceof TFile) bindings[canonical] = existing.path;
  }
  return bindings;
}

// ---- 60-workspace-targeting.js ----
function getActiveMarkdownView(app) { return app.workspace.getActiveViewOfType(MarkdownView); }
function getActiveFile(app) { return getActiveMarkdownView(app)?.file || null; }
function activeLeafContent() { return document.querySelector('.workspace-leaf.mod-active .view-content') || document.querySelector('.workspace-leaf.mod-active'); }
function findActiveEditor() {
  return [...document.querySelectorAll('.workspace-leaf.mod-active .markdown-source-view .cm-editor, .workspace-leaf.mod-active .markdown-source-view .cm-scroller, .workspace-leaf.mod-active .markdown-source-view')].find(isElementVisible) || null;
}


function findActiveNoteTitleElement() {
  const activeLeaf = document.querySelector('.workspace-leaf.mod-active');
  if (!activeLeaf) return null;
  const selectors = [
    '.inline-title[contenteditable="true"]',
    '.inline-title',
    '.view-header-title[contenteditable="true"]',
    '.view-header-title',
    '.view-header-title-container'
  ];
  for (const selector of selectors) {
    const el = activeLeaf.querySelector(selector);
    if (el && isElementVisible(el)) return el;
  }
  return null;
}

function findFileTreeItem(path) {
  const explorer = findVisibleFileExplorer();
  if (!explorer || !path) return null;
  const esc = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(path) : path.replace(/"/g, '\\"');
  const direct = explorer.querySelector(`[data-path="${esc}"]`);
  if (direct) {
    const item = direct.closest('.nav-file, .nav-folder, .tree-item, [data-path]') || direct;
    return isElementVisible(item) ? item : null;
  }
  const name = path.split('/').pop()?.replace(/\.md$/i, '');
  const candidates = [...explorer.querySelectorAll('[data-path]')];
  const found = candidates.find(el => {
    const p = el.getAttribute('data-path') || '';
    const base = p.split('/').pop()?.replace(/\.md$/i, '');
    return p === path || (name && isFlexibleNameMatch(base, name));
  });
  if (!found) return null;
  const item = found.closest('.nav-file, .nav-folder, .tree-item, [data-path]') || found;
  return isElementVisible(item) ? item : null;
}

// A File Explorer leaf may exist in an inactive tab while Search is in front.
// Never infer "Files is open" merely from a hidden file-explorer DOM node.
function isExplorerTabSelected(root) {
  const leaf = root?.closest?.('.workspace-leaf');
  const tabs = leaf?.closest?.('.workspace-tabs');
  if (!tabs || !leaf) return true; // Single-leaf layouts have no tab switcher.
  const activeHeader = tabs.querySelector('.workspace-tab-header.is-active');
  if (!activeHeader) return true;
  // Prefer identity by paired header/leaf order in Obsidian's tab containers.
  const headers = [...tabs.querySelectorAll('.workspace-tab-header-container-inner > .workspace-tab-header')];
  const leaves = [...tabs.querySelectorAll('.workspace-tab-container > .workspace-leaf')];
  const selectedIndex = headers.indexOf(activeHeader);
  if (selectedIndex >= 0 && headers.length === leaves.length && leaves.length > 1) {
    return leaves[selectedIndex] === leaf;
  }
  // Some layouts expose the view type on the tab header instead.
  const headerType = activeHeader.getAttribute('data-type');
  if (headerType && headerType !== 'file-explorer') return false;
  const activeLeaf = tabs.querySelector('.workspace-tab-container > .workspace-leaf.mod-active');
  if (activeLeaf && activeLeaf !== leaf) return false;
  return true;
}
function isExplorerActuallyVisible(root) {
  if (!root || !isElementVisible(root)) return false;
  for (let node = root; node instanceof HTMLElement; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (node.hidden || node.getAttribute('aria-hidden') === 'true' ||
        node.classList.contains('is-hidden') || style.display === 'none' ||
        style.visibility === 'hidden' || style.opacity === '0') return false;
  }
  return isExplorerTabSelected(root);
}
function findVisibleFileExplorer() {
  const left = document.querySelector('.workspace-split.mod-left-split');
  if (!left) return null;
  const splitRect = left.getBoundingClientRect();
  if (left.classList.contains('is-sidedock-collapsed') || left.classList.contains('is-collapsed') || splitRect.width < 70) return null;
  const roots = [...left.querySelectorAll('.workspace-leaf-content[data-type="file-explorer"]')];
  return roots.find(isExplorerActuallyVisible) || null;
}
function isLeftSidebarOpen() {
  const split = document.querySelector('.workspace-split.mod-left-split');
  if (!split) return false;
  const r = split.getBoundingClientRect();
  const body = document.body;
  const collapsed = split.classList.contains('is-sidedock-collapsed') || split.classList.contains('is-collapsed') ||
    body.classList.contains('is-left-sidedock-collapsed') || body.classList.contains('is-left-sidebar-collapsed');
  return !collapsed && r.width > 70 && r.right > 20;
}
function findLeftSidebarToggle(wantOpen = true) {
  const phrases = wantOpen
    ? ['expand left sidebar','open left sidebar','show left sidebar','toggle left sidebar','باز کردن نوار کناری چپ','باز کردن نوار سمت چپ','نمایش نوار کناری چپ','تغییر وضعیت نوار کناری چپ']
    : ['collapse left sidebar','close left sidebar','hide left sidebar','بستن نوار کناری چپ','جمع کردن نوار سمت چپ'];
  const all = [...document.querySelectorAll('[aria-label], [data-tooltip-position]')];
  for (const el of all) {
    const label = `${el.getAttribute('aria-label') || ''} ${el.getAttribute('data-tooltip') || ''}`.toLowerCase();
    if (phrases.some(p => label.includes(p.toLowerCase())) && isElementVisible(el)) return normalizeTargetElement(el);
  }
  for (const icon of ['panel-left-open','panel-left-close','panel-left']) {
    const svg = document.querySelector(`svg.lucide-${icon}, [data-icon="${icon}"]`);
    const btn = svg?.closest('.sidebar-toggle-button,.clickable-icon,button,[role="button"]');
    if (btn && isElementVisible(btn)) return normalizeTargetElement(btn);
  }
  const fallback = document.querySelector('.sidebar-toggle-button.mod-left, .workspace-ribbon .sidebar-toggle-button');
  return isElementVisible(fallback) ? normalizeTargetElement(fallback) : null;
}
function isFileExplorerOpener(el) {
  if (!(el instanceof HTMLElement)) return false;
  const label = `${el.getAttribute('aria-label') || ''} ${el.getAttribute('data-tooltip') || ''} ${el.getAttribute('title') || ''} ${el.getAttribute('data-type') || ''}`.toLowerCase();
  const matchLabel = /(^|\W)(files|file explorer)(\W|$)/i.test(label) ||
    ['فایل‌ها','فایل ها','مرورگر فایل','کاوشگر فایل','file-explorer'].some(term => label.includes(term));
  const icon = el.querySelector('svg.lucide-files, svg.lucide-folder-open, svg.lucide-folder, [data-icon="files"]');
  return !!(matchLabel || icon);
}
function findFileExplorerOpener() {
  // If Search is the selected left tab, highlight the actual Files tab, not an old hidden view.
  const tabs = document.querySelectorAll('.workspace-split.mod-left-split .workspace-tab-header');
  for (const tab of tabs) {
    if (isElementVisible(tab) && isFileExplorerOpener(tab)) return tab;
  }
  // The left ribbon can also expose Files depending on theme/Obsidian version.
  const ribbon = document.querySelector('.workspace-ribbon.mod-left');
  if (ribbon) {
    for (const el of ribbon.querySelectorAll('.side-dock-ribbon-action, .clickable-icon, button, [role="button"]')) {
      const target = normalizeTargetElement(el);
      if (target && isElementVisible(target) && isFileExplorerOpener(target)) return target;
    }
  }
  return null; // No misleading spotlight when there is no reliable target.
}
function findExplorerToolbar(explorer = findVisibleFileExplorer()) {
  // Limit button targeting to the actual File Explorer header, never the whole Files view.
  if (!explorer) return null;
  return explorer.querySelector('.nav-header .nav-buttons-container, .nav-header, .nav-buttons-container');
}
function findExplorerAction(labels, icons) {
  const toolbar = findExplorerToolbar();
  if (!toolbar) return null;
  const normalizedLabels = labels.map(x => x.toLowerCase());
  const candidates = [...toolbar.querySelectorAll('button, .nav-action-button, .clickable-icon, [role="button"]')]
    .map(el => normalizeTargetElement(el))
    .filter((el, index, arr) => el && arr.indexOf(el) === index && isElementVisible(el) && toolbar.contains(el));
  let best = null;
  for (const el of candidates) {
    const label = `${el.getAttribute('aria-label') || ''} ${el.getAttribute('data-tooltip') || ''} ${el.getAttribute('title') || ''}`.toLowerCase();
    const iconEl = el.querySelector('svg[class*="lucide-"], [data-icon]');
    const iconText = `${iconEl?.getAttribute?.('data-icon') || ''} ${iconEl?.getAttribute?.('class') || ''}`.toLowerCase();
    const labelMatch = normalizedLabels.some(x => label === x || label.includes(x));
    const iconMatch = icons.some(x => iconText.includes(`lucide-${x.toLowerCase()}`) || iconText.includes(`data-icon-${x.toLowerCase()}`) || iconText.trim() === x.toLowerCase());
    if (!labelMatch && !iconMatch) continue;
    const score = (labelMatch ? 100 : 0) + (iconMatch ? 60 : 0);
    if (!best || score > best.score) best = { el, score };
  }
  return best?.el || null;
}
function findNewNoteButton() {
  return findExplorerAction(
    ['new note','create new note','new file','یادداشت جدید','ساخت یادداشت','فایل جدید'],
    ['file-plus-2','file-plus','file-pen-line','square-pen']
  );
}
function findNewFolderButton() {
  return findExplorerAction(
    ['new folder','create new folder','پوشه جدید','ساخت پوشه'],
    ['folder-plus','folder-plus-2']
  );
}
function findFileNode(path) {
  const item = findFileTreeItem(path);
  if (!item) return null;
  const title = item.querySelector?.('.nav-file-title, .nav-folder-title, .tree-item-inner, .nav-file-title-content, .nav-folder-title-content');
  return title && isElementVisible(title) ? title : item;
}
function findModeToggle() {
  const leaf = document.querySelector('.workspace-leaf.mod-active'); if (!leaf) return null;
  const all = [...leaf.querySelectorAll('[aria-label], [data-tooltip], .view-action')];
  const phrases = ['edit','editing view','reading view','source mode','ویرایش','نمای خواندن','حالت منبع'];
  const found = all.find(el => phrases.some(p => `${el.getAttribute('aria-label') || ''} ${el.getAttribute('data-tooltip') || ''}`.toLowerCase().includes(p.toLowerCase())) && isElementVisible(el));
  return normalizeTargetElement(found);
}
function normalizeTargetElement(el) {
  if (!(el instanceof HTMLElement)) return null;
  return el.closest('button,.clickable-icon,.nav-action-button,.side-dock-ribbon-action,.sidebar-toggle-button,[role="button"]') || el;
}
function normalizeSpotlightRect(el, fallback) {
  const target = normalizeTargetElement(el);
  const r = target?.getBoundingClientRect?.();
  return isRectVisible(r) ? r : fallback;
}
function normalizeLearningName(value) {
  return String(value || '')
    .replace(/\.md$/i, '')
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .toLowerCase()
    .replace(/[\u200c\u200f\u200e]/g, ' ')
    .replace(/[–—−ـ_]+/g, '-')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\b0+(\d+)\b/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
function isFlexibleNameMatch(actual, expected) {
  const a = normalizeLearningName(actual), b = normalizeLearningName(expected);
  return !!a && a === b;
}

function isPlaceholderNoteName(name) {
  const n = normalizeLearningName(name);
  return !n || /^(untitled|بدون نام|یادداشت جدید|new note)( \d+)?$/.test(n);
}
function findFlexibleFolder(app, expected) {
  const folders = app.vault.getAllLoadedFiles?.().filter(x => x instanceof TFolder) || [];
  const matches = folders.filter(f => isFlexibleNameMatch(f.name, expected));
  return matches.length === 1 ? matches[0] : null;
}
function findFlexibleFile(app, expectedBase, parentPath = null) {
  const files = app.vault.getMarkdownFiles?.() || [];
  if (!parentPath) return null;
  const matches = files.filter(f => f.parent?.path === parentPath && isFlexibleNameMatch(f.basename, expectedBase));
  return matches.length === 1 ? matches[0] : null;
}

function isElementVisible(el) {
  if (!(el instanceof HTMLElement)) return false;
  const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
  return r.width > 2 && r.height > 2 && r.right > 0 && r.bottom > 0 && r.left < window.innerWidth && r.top < window.innerHeight && s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0';
}
function isRectVisible(r) { return r && r.width > 2 && r.height > 2 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth; }

// ---- 70-positioning.js ----
function getStageAnchorRect(controller) {
  if (!controller || controller.isDestroyed) return null;
  if (controller.state.stage === 'EXERCISE') {
    const zone = controller.overlay?.el;
    const zr = zone?.getBoundingClientRect?.();
    if (zone?.hasClass?.('is-visible') && isRectVisible(zr)) return zr;
    const cursor = getCursorRect(controller.app);
    if (cursor) return cursor;
  }
  if (controller.state.stage === 'DEMO_RUNNING') {
    if (isRectVisible(controller.demoAnchorRect)) return controller.demoAnchorRect;
    const cursor = getCursorRect(controller.app);
    if (cursor) return cursor;
  }
  if (['DEMO_READY','DEMO_REVIEW','COMPLETE'].includes(controller.state.stage)) {
    const cursor = getCursorRect(controller.app);
    if (cursor) return cursor;
  }
  const editor = findActiveEditor();
  if (editor && isElementVisible(editor)) {
    const r = editor.getBoundingClientRect();
    const y = r.top + Math.min(110, Math.max(50, r.height * .22));
    return { left: r.left + r.width * .52, right: r.left + r.width * .52 + 4, top: y, bottom: y + 22, width: 4, height: 22 };
  }
  return null;
}

function collectProtectedRects(controller) {
  const out = [];
  const overlay = controller.overlay?.el;
  if (overlay && overlay.hasClass('is-visible')) out.push(expandRect(overlay.getBoundingClientRect(), 18));
  const tip = controller.overlay?.caretTip;
  if (tip && tip.hasClass('is-visible')) out.push(expandRect(tip.getBoundingClientRect(), 8));
  const cursor = getCursorRect(controller.app);
  if (cursor && (controller.state.stage === 'DEMO_RUNNING' || controller.state.stage === 'EXERCISE')) out.push(expandRect(cursor, 62));
  if (controller.demoAnchorRect && controller.state.stage === 'DEMO_RUNNING') out.push(expandRect(controller.demoAnchorRect, 72));
  return out.filter(isRectVisible);
}
function getCursorRect(app) {
  const view = getActiveMarkdownView(app); if (!view) return null;
  try {
    const cm = view.editor.cm;
    const off = view.editor.posToOffset(view.editor.getCursor());
    const r = cm?.coordsAtPos?.(off);
    if (r) return { left: r.left, right: r.right || r.left + 2, top: r.top, bottom: r.bottom, width: Math.max(2, (r.right || r.left + 2) - r.left), height: Math.max(18, r.bottom - r.top) };
  } catch (_) {}
  const line = document.querySelector('.workspace-leaf.mod-active .cm-activeLine');
  return line?.getBoundingClientRect?.() || null;
}
function buildCoachCandidates(w, h, vw, vh, target) {
  const m = 14, gap = 18, out = [];
  const leftSidebar = document.querySelector('.workspace-split.mod-left-split');
  const rightSidebar = document.querySelector('.workspace-split.mod-right-split');
  if (leftSidebar && isElementVisible(leftSidebar)) { const r = leftSidebar.getBoundingClientRect(); if (r.width >= w + 16) out.push({ left: r.left + 8, top: clamp((vh-h)/2, m, vh-h-m), kind: 'sidebar' }); }
  if (rightSidebar && isElementVisible(rightSidebar)) { const r = rightSidebar.getBoundingClientRect(); if (r.width >= w + 16) out.push({ left: r.right - w - 8, top: clamp((vh-h)/2, m, vh-h-m), kind: 'sidebar' }); }
  const editor = findActiveEditor();
  const content = document.querySelector('.workspace-leaf.mod-active .markdown-source-view .cm-content');
  if (editor && content) {
    const er = editor.getBoundingClientRect(), cr = content.getBoundingClientRect();
    if (cr.left - er.left >= w + gap) out.push({ left: cr.left - w - gap, top: clamp(cr.top + 18, m, vh-h-m), kind: 'editor-gutter' });
    if (er.right - cr.right >= w + gap) out.push({ left: cr.right + gap, top: clamp(cr.top + 18, m, vh-h-m), kind: 'editor-gutter' });
  }
  if (target) {
    out.push({ left: target.left - w - gap, top: target.top + target.height/2 - h/2, kind: 'left' });
    out.push({ left: target.right + gap, top: target.top + target.height/2 - h/2, kind: 'right' });
    out.push({ left: target.left + target.width/2 - w/2, top: target.top - h - gap, kind: 'top' });
    out.push({ left: target.left + target.width/2 - w/2, top: target.bottom + gap, kind: 'bottom' });
  }
  out.push({ left: m, top: m, kind: 'corner' });
  out.push({ left: vw - w - m, top: m, kind: 'corner' });
  out.push({ left: m, top: vh - h - m, kind: 'corner' });
  out.push({ left: vw - w - m, top: vh - h - m, kind: 'corner' });
  return out;
}
function overlapArea(a,b) { const x = Math.max(0, Math.min(a.right,b.right)-Math.max(a.left,b.left)); const y = Math.max(0, Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)); return x*y; }
function distancePenalty(a,b) { const ax=(a.left+a.right)/2, ay=(a.top+a.bottom)/2, bx=(b.left+b.right)/2, by=(b.top+b.bottom)/2; return Math.hypot(ax-bx, ay-by); }
function expandRect(r,p) { return { left:r.left-p, top:r.top-p, right:r.right+p, bottom:r.bottom+p, width:r.width+p*2, height:r.height+p*2 }; }
function clamp(v,min,max) { return Math.min(Math.max(v,min),max); }
function advanceCursor(pos,text) { const lines=text.split('\n'); return lines.length===1?{line:pos.line,ch:pos.ch+text.length}:{line:pos.line+lines.length-1,ch:lines[lines.length-1].length}; }

// ---- 80-help-and-assist.js ----
function getHelpGuide(lesson) {
  const map = {
    intro: { text: 'فقط یک جمله معمولی بنویس؛ Markdown خاصی لازم نیست.', example: 'می‌خواهم زیست را طوری یاد بگیرم که هفته بعد هم یادم بماند.' },
    note: { text: 'یک موضوع واقعی بنویس؛ فقط متن معمولی کافی است.', example: 'موضوع من: حافظه و یادگیری' },
    headings: { text: 'دو علامت # بنویس، یک فاصله بگذار و بعد عنوان را بنویس.', example: '## سؤال‌های مرور' },
    emphasis: { text: 'برای Bold دو ستاره قبل و بعد؛ برای Italic یک ستاره قبل و بعد قرار بده.', example: '**نکته مهم**  و  *یادآوری*' },
    bullets: { text: 'هر Bullet را با خط تیره و یک فاصله شروع کن.', example: '- سؤال بساز' },
    ordered: { text: 'هر خط را با شماره، نقطه و فاصله شروع کن.', example: '1. سؤال را بخوان' },
    'self-explain': { text: 'اول خط علامت > و یک فاصله بگذار، بعد جمله خودت را بنویس.', example: '> به زبان خودم یعنی...' },
    'question-callout': { text: 'خط اول نوع Callout است؛ خط دوم سؤال توست. هر دو خط با > شروع می‌شوند.', example: '> [!question]\n> چرا این موضوع مهم است؟' },
    spacing: { text: 'خط تیره، فاصله، براکت خالی، فاصله و سپس متن Task.', example: '- [ ] مرور فردا' },
    table: { text: 'سه خط کافی است: سربرگ، خط جداکننده با --- و یک ردیف داده.', example: '| روش | کاربرد |\n|---|---|\n| بازیابی | تمرین یادآوری |' },
    links: { text: 'دو براکت باز، نام Note یا مفهوم، سپس دو براکت بسته.', example: '[[حافظه کاری]]' },
    'source-link': { text: 'عنوان را داخل [] و آدرس را بلافاصله داخل () قرار بده.', example: '[راهنمای Obsidian](https://help.obsidian.md)' },
    footnote: { text: 'یک marker در متن بساز و پایین‌تر همان شناسه را با : تعریف کن.', example: 'یک جمله.[^1]\n\n[^1]: توضیح منبع' },
    code: { text: 'Inline Code با یک backtick در دو طرف؛ برای پایتون Code Block را با ```python شروع کن و با ``` ببند.', example: '`print()`\n\n```python\nfor i in range(3):\n    print(i)\n```' },
    final: { text: 'چهار جزء را یکی‌یکی بساز: H2، Question Callout، Task و Internal Link.', example: '## کارت مرور من\n\n> [!question]\n> سؤال من؟\n\n- [ ] مرور بعدی\n\n[[موضوع مرتبط]]' },
  };
  return map[lesson?.id] || { text: lesson?.hint || 'نمونه را دوباره نگاه کن و همان الگو را با محتوای خودت بساز.', example: '' };
}

function getAssistExerciseText(id) {
  const samples = {
    note: 'موضوع من برای این هفته «حافظه و یادگیری» است.',
    headings: '## چیزهایی که هنوز نمی‌فهمم',
    emphasis: '**اصل مهم:** قبل از نگاه کردن تلاش می‌کنم.\n\n*یادآوری:* اشتباه‌ها را بررسی می‌کنم.',
    bullets: '- قبل از مطالعه سؤال می‌سازم\n- بدون نگاه پاسخ می‌دهم\n- اشتباه‌ها را بررسی می‌کنم',
    ordered: '1. سؤال را می‌خوانم\n2. بدون نگاه جواب می‌دهم\n3. پاسخ را بررسی می‌کنم',
    'self-explain': '> بازیابی فعال یعنی قبل از دیدن جواب، خودم تلاش می‌کنم آن را از حافظه بیرون بکشم.',
    'question-callout': '> [!question]\n> چرا تلاش برای یادآوری می‌تواند به یادگیری کمک کند؟',
    spacing: '- [ ] مرور فردا\n- [ ] مرور سه روز بعد\n- [ ] خودآزمایی هفته آینده',
    table: '| روش | کاربرد |\n|---|---|\n| بازیابی | سنجش یادآوری |\n| فاصله‌گذاری | مرور در زمان‌های جدا |',
    links: '[[حافظه کاری]]',
    'source-link': '[راهنمای Obsidian](https://help.obsidian.md)',
    footnote: 'مرور فاصله‌دار می‌تواند مفید باشد.[^1]\n\n[^1]: توضیح منبع یا یادداشت تکمیلی.',
    code: '`print()`\n\n```python\nfor i in range(3):\n    print(i)\n```',
    final: '## کارت مرور من\n\n> [!question]\n> چرا مرور فاصله‌دار مفید است؟\n\n- [ ] مرور بعدی\n\n[[بازیابی فعال]]',
  };
  return samples[id] || '';
}

function getAdaptiveCaretGuide(lesson, text, result) {
  const id = lesson?.id;
  const value = String(text || '').replace(/\r\n?/g, '\n');
  const trimmed = value.trim();
  if (!trimmed) return lesson?.caretGuide || lesson?.task || 'از اینجا شروع کن';

  if (result?.complete) return 'آفرین؛ ساختار درست شد. حالا معنای نوشته‌ات را یک بار بخوان.';

  switch (id) {
    case 'headings':
      if (/^\s*#(?!#)/m.test(value)) return 'اینجا H2 می‌خواهیم؛ یک # دیگر اضافه کن تا اول خط ## شود.';
      if (/^\s*##[^ #\t]/m.test(value)) return 'بعد از ## یک فاصله بگذار؛ بعد عنوانت را بنویس.';
      if (!/^\s*##\s+/m.test(value)) return 'اول خط دو # و بعد یک فاصله بنویس:  ## عنوان';
      break;
    case 'emphasis': {
      const bold = /\*\*[^*\n]+\*\*/.test(value) || /__[^_\n]+__/.test(value);
      const italic = /(^|[^*])\*[^*\n]+\*(?!\*)/m.test(value) || /(^|[^_])_[^_\n]+_(?!_)/m.test(value);
      const doubleStars = (value.match(/\*\*/g) || []).length;
      if (doubleStars % 2 === 1) return 'Bold باز مانده؛ دو ستاره دیگر در انتهای عبارت بگذار.';
      if (!bold) return 'اول یک عبارت را با دو ستاره در دو طرف Bold کن: **نکته مهم**';
      if (!italic) return 'Bold درست شد؛ حالا یک عبارت جدا را با یک ستاره در دو طرف Italic کن.';
      break;
    }
    case 'bullets': {
      const count = (value.match(/^\s*[-*+]\s+\S.*$/gm) || []).length;
      if (/^\s*-(?!\s)/m.test(value)) return 'بعد از خط تیره یک فاصله بگذار تا Bullet ساخته شود.';
      return `${count} Bullet داری؛ ${Math.max(0, 3 - count)} مورد دیگر لازم است.`;
    }
    case 'ordered': {
      const count = (value.match(/^\s*\d+[.)]\s+\S.*$/gm) || []).length;
      if (/^\s*\d+[.)](?!\s)/m.test(value)) return 'بعد از شماره و نقطه یک فاصله بگذار.';
      return `${count} مرحله داری؛ ${Math.max(0, 3 - count)} مرحله دیگر اضافه کن.`;
    }
    case 'self-explain':
      if (/^\s*>(?!\s)/m.test(value)) return 'بعد از > یک فاصله بگذار، بعد توضیحت را بنویس.';
      if (!/^\s*>\s+/m.test(value)) return 'خط را با > و یک فاصله شروع کن؛ بعد با زبان خودت توضیح بده.';
      return 'Quote ساخته شد؛ جمله‌ات را کمی کامل‌تر کن.';
    case 'question-callout':
      if (/\[!question\]/i.test(value) && !/^\s*>\s*\[!question\]/im.test(value)) return 'خود [!question] درست است؛ فقط اول خط > و یک فاصله هم لازم است.';
      if (!/^\s*>\s*\[!question\]/im.test(value)) return 'خط اول را این‌طور بساز:  > [!question]';
      if (!/[?؟]/.test(value)) return 'Callout درست شد؛ حالا داخلش یک سؤال واقعی با ؟ بنویس.';
      break;
    case 'spacing': {
      const tasks = (value.match(/^\s*[-*+]\s+\[[ xX]\]\s+\S.*$/gm) || []).length;
      if (/^\s*-\s*\[\s*\](?!\s)/m.test(value)) return 'بعد از [ ] یک فاصله بگذار و متن Task را بنویس.';
      return `${tasks} Task داری؛ ${Math.max(0, 3 - tasks)} مرور دیگر اضافه کن.`;
    }
    case 'table': {
      const lines = value.split('\n').filter(line => line.trim());
      if (lines.length === 1) return 'سربرگ را داری؛ خط بعدی باید جداکننده باشد:  |---|---|';
      if (lines.length >= 2 && !/^\s*\|?\s*:?-{2,}:?\s*\|/.test(lines[1])) return 'خط دوم جدول باید فقط جداکننده ستون‌ها باشد؛ مثل |---|---|';
      return 'حالا یک ردیف داده اضافه کن و تعداد ستون‌ها را مثل سربرگ نگه دار.';
    }
    case 'links':
      if (/\[\[[^\]]*$/.test(value)) return 'لینک را شروع کردی؛ در انتها دو ] بگذار تا بسته شود.';
      if (!/\[\[/.test(value)) return 'دو [ باز بنویس، نام مفهوم را وارد کن و با دو ] ببند.';
      break;
    case 'source-link':
      if (/\[[^\]]+\]\([^)]*$/.test(value)) return 'عنوان آماده است؛ آدرس https را داخل پرانتز کامل کن و ) را ببند.';
      if (/\]\(http:\/\//i.test(value)) return 'برای این تمرین از آدرس https استفاده کن.';
      if (!/\[[^\]]+\]\(/.test(value)) return 'اول عنوان را داخل [] بنویس و بلافاصله آدرس را داخل () بگذار.';
      break;
    case 'footnote':
      if (/\[\^([^\]\s]+)\]/.test(value) && !/^\s*\[\^[^\]\s]+\]:/m.test(value)) return 'ارجاع ساخته شد؛ پایین‌تر همان شناسه را با : تعریف کن.';
      if (/^\s*\[\^([^\]\s]+)\]:/m.test(value) && !/\[\^[^\]\s]+\](?!:)/.test(value)) return 'تعریف Footnote را داری؛ همان شناسه را داخل متن هم ارجاع بده.';
      break;
    case 'code': {
      const inline = /(^|[^`])`[^`\n]+`(?!`)/m.test(value);
      const fences = (value.match(/^\s*```/gm) || []).length;
      if (!inline) return 'اول یک Inline Code کوتاه مثل `print()` بساز.';
      if (fences === 1) return 'Code Block باز مانده؛ پایین کد سه backtick دیگر بگذار تا بسته شود.';
      if (fences < 2) return 'Inline Code درست شد؛ حالا یک بلوک ```python کوتاه اضافه کن.';
      break;
    }
    case 'final':
      return result?.next || 'یک جزء مانده؛ پیام راهنما می‌گوید کدام بخش را اضافه کنی.';
  }
  return result?.next || lesson?.hint || 'نمونه را دوباره نگاه کن و همان الگو را با محتوای خودت بساز.';
}

const LearningCoachPerformance = (() => { const module = { exports: {} };
'use strict';
// Bounded local-only aggregates; never stores event contents, paths or identities.
const {performance}=require('node:perf_hooks');
const LABELS=Object.freeze(['flush','graph','file_checkpoint','workspace_checkpoint','codec','transport','bundle','snapshot_capture','snapshot_upload','snapshot_cleanup','background_wait']);
const PROFILES=Object.freeze({
  observe:Object.freeze({maxDelay:0,queueThreshold:1,lagThreshold:Infinity}),
  efficiency:Object.freeze({maxDelay:10000,queueThreshold:.30,lagThreshold:20}),
  balanced:Object.freeze({maxDelay:5000,queueThreshold:.50,lagThreshold:40}),
  performance:Object.freeze({maxDelay:1000,queueThreshold:.75,lagThreshold:80}),
});
const finite=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
const round=n=>Math.round(n*100)/100;
class WindowStats {
  constructor(capacity=256){this.values=new Float64Array(capacity);this.pos=0;this.length=0;this.count=0;this.total=0;this.max=0;}
  add(n){if(!finite(n))return;this.values[this.pos]=n;this.pos=(this.pos+1)%this.values.length;this.length=Math.min(this.length+1,this.values.length);this.count++;this.total+=n;this.max=Math.max(this.max,n);}
  report(){const v=Array.from(this.values.subarray(0,this.length)).sort((a,b)=>a-b);const q=p=>v.length?round(v[Math.ceil(p*v.length)-1]):null;
    return {count:this.count,recent_samples:v.length,mean_ms:this.count?round(this.total/this.count):null,p50_ms:q(.5),p95_ms:q(.95),p99_ms:q(.99),max_ms:this.count?round(this.max):null};}
}
class PerformanceManager {
  constructor({clock=()=>performance.now(),sleep=ms=>new Promise(r=>setTimeout(r,ms)),queue=()=>null,processStats=process,profile='balanced'}={}){
    this.clock=clock;this.sleep=sleep;this.queue=queue;this.processStats=processStats;this.setProfile(profile);
    this.metrics=Object.fromEntries(LABELS.map(k=>[k,new WindowStats()]));this.active=Object.fromEntries(LABELS.map(k=>[k,0]));
    this.errors=Object.fromEntries(LABELS.map(k=>[k,0]));this.lag=new WindowStats();this.lastLag=null;this.timer=null;this.stopped=false;
    this.queuePeak=0;this.queueSamples=0;this.dropCount=0;this.deferrals=0;this.deadlines=0;this.processSample=null;this.startTime=this.clock();
  }
  setProfile(name){if(!Object.hasOwn(PROFILES,name))throw Error('unknown_performance_profile');this.profile=name;}
  readQueue(){try{const q=this.queue();if(!q||!finite(q.bytes)||!finite(q.limit)||q.limit<=0)return null;return Math.max(q.bytes/q.limit,finite(q.records)&&finite(q.recordLimit)&&q.recordLimit>0?q.records/q.recordLimit:0);}catch(_){return null;}}
  sampleQueue(){const q=this.readQueue();if(q!==null){this.queueSamples++;this.queuePeak=Math.max(this.queuePeak,q);}return q;}
  sampleProcess(now){try{
    const cpu=this.processStats.cpuUsage(),mem=this.processStats.memoryUsage(),prev=this.cpuBaseline;this.cpuBaseline={now,cpu};
    const delta=prev?now-prev.now:0,used=prev?(cpu.user+cpu.system-prev.cpu.user-prev.cpu.system):0;
    this.processSample={cpu_percent_one_core:delta>0&&used>=0?round(used/(delta*1000)*100):null,rss_bytes:finite(mem.rss)?mem.rss:null,heap_used_bytes:finite(mem.heapUsed)?mem.heapUsed:null};
  }catch(_){this.processSample=null;}}
  start(){if(this.timer)return;this.stopped=false;let last=this.clock(),lastProc=last;this.sampleProcess(last);
    this.timer=setInterval(()=>{const now=this.clock();this.lastLag=Math.max(0,now-last-1000);this.lag.add(this.lastLag);last=now;
      this.sampleQueue();if(now-lastProc>=5000){this.sampleProcess(now);lastProc=now;}},1000);this.timer.unref?.();}
  stop(){this.stopped=true;if(this.timer)clearInterval(this.timer);this.timer=null;}
  noteDrop(){this.dropCount++;}
  begin(name){if(!Object.hasOwn(this.metrics,name))throw Error('unknown_metric');const t=this.clock();this.active[name]++;let ended=false;
    return (failed=false)=>{if(ended)return;ended=true;this.active[name]--;this.metrics[name].add(Math.max(0,this.clock()-t));if(failed)this.errors[name]++;};}
  measure(name,fn){const done=this.begin(name);try{const result=fn();if(result&&typeof result.then==='function'){Promise.resolve(result).then(()=>done(),()=>done(true));return result;}done();return result;}catch(e){done(true);throw e;}}
  pressure(){const p=PROFILES[this.profile],q=this.sampleQueue();return this.active.flush>0||this.active.codec>0||this.active.transport>0||(q!==null&&q>=p.queueThreshold)||(this.lastLag!==null&&this.lastLag>=p.lagThreshold);}
  // Admission only for noncritical work, never locks or waits on capture/WAL.
  async waitForBackground({cancelled=()=>false}={}){
    const limit=PROFILES[this.profile].maxDelay,start=this.clock();if(this.stopped||cancelled()||!limit||!this.pressure())return 0;
    this.deferrals++;const done=this.begin('background_wait');try{
      for(let i=0;i<Math.ceil(limit/250)&&!this.stopped&&!cancelled()&&this.pressure();i++){
        const remain=limit-(this.clock()-start);if(remain<=0)break;await this.sleep(Math.min(250,remain));
      }
      const elapsed=Math.max(0,this.clock()-start);
      if(!this.stopped&&!cancelled()&&this.pressure())this.deadlines++;
      return elapsed;
    }finally{done();}
  }
  report(){return {schema_version:'1.0.0',scope:'local_plugin_lifetime; process metrics include other Obsidian work',profile:this.profile,
      uptime_ms:round(Math.max(0,this.clock()-this.startTime)),process:this.processSample,loop_timer_delay:this.lag.report(),
      buffer:{utilization:this.readQueue(),sampled_peak:this.queueSamples?this.queuePeak:null,samples:this.queueSamples,reported_drop_calls:this.dropCount},
      background:{deferrals:this.deferrals,deadlines_reached:this.deadlines},
      operations:Object.fromEntries(LABELS.map(k=>[k,{...this.metrics[k].report(),active:this.active[k],rejections:this.errors[k]}]))};}
}
module.exports={PerformanceManager,WindowStats,PROFILES,LABELS};

return module.exports; })();
const OperationalSqlite = (() => { const module = { exports: {} };
'use strict';
// Shared local metadata primitives. No capture, network, or credential access.
const fs=require('node:fs/promises');
const path=require('node:path');
const crypto=require('node:crypto');
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const clone=v=>JSON.parse(JSON.stringify(v));
let checked=false,engine=null;
function runtime(){
  if(!checked){
    checked=true;
    try{
      const {DatabaseSync}=require('node:sqlite');
      const db=new DatabaseSync(':memory:');
      try{db.prepare('SELECT 1').get();engine=DatabaseSync;}finally{db.close();}
    }catch(_){engine=null;}
  }
  return engine;
}
async function exists(file){
  try{const st=await fs.lstat(file);if(!st.isFile()||st.isSymbolicLink())throw Error('operational_sqlite_unsafe_path');return true;}
  catch(e){if(e.code==='ENOENT')return false;throw e;}
}
async function syncDir(dir){
  if(process.platform==='win32')return;
  const h=await fs.open(dir,'r');try{await h.sync();}finally{await h.close();}
}
async function atomicWrite(file,bytes){
  const tmp=file+'.'+crypto.randomBytes(12).toString('hex')+'.partial';
  let h;
  try{
    h=await fs.open(tmp,'wx',0o600);await h.writeFile(bytes);await h.sync();await h.close();h=null;
    await fs.rename(tmp,file);await syncDir(path.dirname(file));
  }finally{if(h)await h.close().catch(()=>{});await fs.unlink(tmp).catch(()=>{});}
}
function tx(db,work){
  db.exec('BEGIN IMMEDIATE');
  try{const v=work();db.exec('COMMIT');return v;}
  catch(e){try{db.exec('ROLLBACK');}catch(_){}throw e;}
}
function configure(db){db.exec('PRAGMA foreign_keys=ON; PRAGMA trusted_schema=OFF; PRAGMA busy_timeout=50; PRAGMA synchronous=FULL;');}
function wal(db){if(db.prepare('PRAGMA journal_mode=WAL').get().journal_mode!=='wal')throw Error('operational_sqlite_wal_unavailable');}
const chains=new Map();
function serial(key,work){
  const before=chains.get(key)||Promise.resolve();
  const current=before.catch(()=>{}).then(work);
  chains.set(key,current);
  return current.finally(()=>{if(chains.get(key)===current)chains.delete(key);});
}
// Create a fully initialized database off to the side. A crash before
// publication leaves the legacy source unchanged. Never overwrite a DB.
async function publish(file,ddl,initialize){
  const Engine=runtime();
  const tmp=file+'.migration-'+crypto.randomBytes(12).toString('hex');
  const h=await fs.open(tmp,'wx',0o600);await h.close();
  let db;
  try{
    db=new Engine(tmp);configure(db);db.exec('PRAGMA journal_mode=DELETE');
    tx(db,()=>{db.exec(ddl);initialize(db);});
    if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||db.prepare('PRAGMA foreign_key_check').all().length)
      throw Error('operational_sqlite_initial_integrity_failed');
    db.close();db=null;
    const fd=await fs.open(tmp,'r+');try{await fd.sync();}finally{await fd.close();}
    try{await fs.link(tmp,file);}catch(e){if(e.code!=='EEXIST')throw e;}
    await syncDir(path.dirname(file));
  }finally{if(db)db.close();await fs.unlink(tmp).catch(()=>{});await fs.unlink(tmp+'-journal').catch(()=>{});}
}
async function openExisting(file){
  if(!await exists(file))throw Error('operational_sqlite_database_missing');
  for(const suffix of ['-wal','-shm','-journal'])await exists(file+suffix);
  const Engine=runtime();
  if(!Engine)throw Error('operational_sqlite_runtime_required');
  const db=new Engine(file);
  try{configure(db);wal(db);return db;}catch(e){db.close();throw e;}
}
async function hasSidecars(file){for(const suffix of ['-wal','-shm','-journal'])if(await exists(file+suffix))return true;return false;}
module.exports={runtime,sha,clone,exists,atomicWrite,syncDir,tx,serial,publish,openExisting,hasSidecars};

return module.exports; })();
const TelemetryStateStore = (() => { const module = { exports: {} };
'use strict';
// Transport metadata only. Raw events, canonical JSONL, WAL payload, chunks,
// bundle files and all network contracts are unchanged.
const fs=require('node:fs/promises');
const path=require('node:path');
const O=OperationalSqlite;
const MARK='LC-SQLITE-TRANSPORT-V1\n';
const HASH=/^[a-f0-9]{64}$/;
const ID=/^[A-Za-z0-9._-]{1,200}$/;
const STREAMS=['forensic','research','episodes','checkpoints','errors'];
const MAX_BYTES=32*1024*1024;
const DDL=[
'CREATE TABLE identity(key TEXT PRIMARY KEY,value TEXT NOT NULL) STRICT;',
'CREATE TABLE session_state(singleton INTEGER PRIMARY KEY CHECK(singleton=1),revision INTEGER NOT NULL,body TEXT NOT NULL) STRICT;',
'CREATE TABLE chunks(id TEXT PRIMARY KEY,sha256 TEXT NOT NULL,bytes INTEGER NOT NULL,first_q INTEGER,last_q INTEGER,acked INTEGER NOT NULL CHECK(acked IN (0,1)),body TEXT NOT NULL) STRICT;',
'CREATE INDEX chunks_pending ON chunks(acked,id);',
'CREATE TABLE journal_intents(digest TEXT PRIMARY KEY,created_at TEXT NOT NULL,completed_at TEXT) STRICT;',
'CREATE UNIQUE INDEX single_pending_intent ON journal_intents((1)) WHERE completed_at IS NULL;',
'CREATE TABLE stream_batches(digest TEXT NOT NULL REFERENCES journal_intents(digest),stream TEXT NOT NULL,records INTEGER NOT NULL,first_q INTEGER NOT NULL,last_q INTEGER NOT NULL,first_sq INTEGER NOT NULL,last_sq INTEGER NOT NULL,PRIMARY KEY(digest,stream)) STRICT;',
'CREATE INDEX stream_batch_sequence ON stream_batches(stream,last_sq);',
'PRAGMA user_version=1;'
].join('\n');
const baselines=new WeakMap();
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const dbFile=file=>path.join(path.dirname(file),'state.sqlite3');
function validateIdentity(id,vault){
  if(typeof id!=='string'||!ID.test(id)||id==='.'||id==='..'||typeof vault!=='string'||!vault||vault.length>512)
    throw Error('telemetry_sqlite_invalid_identity');
}
function validate(state,id){
  if(!state||typeof state!=='object'||state.session_id!==id||
    state.schema_version!=='4.0.0'||typeof state.participant_id!=='string'||!state.participant_id||
    !Array.isArray(state.chunks)||state.chunks.length>100000)
    throw Error('telemetry_sqlite_invalid_state');
  const seen=new Set();
  for(const c of state.chunks){
    if(!c||!(/^\d{8}$/.test(c.id))||seen.has(c.id)||!HASH.test(c.sha256||'')||
       !Number.isSafeInteger(c.bytes)||c.bytes<=0||typeof c.acked!=='boolean'||
       (c.first_q!==null&&!Number.isSafeInteger(c.first_q))||
       (c.last_q!==null&&!Number.isSafeInteger(c.last_q))||
       (c.first_q!==null&&c.last_q!==null&&c.first_q>c.last_q))
      throw Error('telemetry_sqlite_invalid_chunk');
    seen.add(c.id);
  }
  if(!Number.isSafeInteger(state.next_chunk_id)||state.next_chunk_id<1||
     state.chunks.some(c=>Number(c.id)>=state.next_chunk_id))throw Error('telemetry_sqlite_invalid_next_chunk_id');
  if(Buffer.byteLength(JSON.stringify(state))>MAX_BYTES)throw Error('telemetry_sqlite_state_too_large');
}
function setChunk(db,c){
  db.prepare('INSERT INTO chunks VALUES (?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET sha256=excluded.sha256,bytes=excluded.bytes,first_q=excluded.first_q,last_q=excluded.last_q,acked=excluded.acked,body=excluded.body')
    .run(c.id,c.sha256,c.bytes,c.first_q,c.last_q,c.acked?1:0,JSON.stringify(c));
}
function body(state){const {chunks,...rest}=state;return JSON.stringify(rest);}
function readState(db,id){
  const row=db.prepare('SELECT revision,body FROM session_state WHERE singleton=1').get();
  if(!row)throw Error('telemetry_sqlite_missing_state');
  const state=JSON.parse(row.body);
  state.chunks=db.prepare('SELECT body FROM chunks ORDER BY id').all().map(x=>JSON.parse(x.body));
  validate(state,id);return {state,revision:row.revision};
}
async function readLegacy(file){
  if(!await O.exists(file))return null;
  const st=await fs.stat(file);
  if(st.size>MAX_BYTES)throw Error('telemetry_sqlite_legacy_state_too_large');
  return await fs.readFile(file,'utf8');
}
const sourceHash=raw=>O.sha(raw===null?'absent:state.json':'present:'+raw);
async function open(file,id,vault,defaults,{create=true}={}){
  validateIdentity(id,vault);
  const dbPath=dbFile(file);
  const present=await O.exists(dbPath);
  const raw=await readLegacy(file);
  const marked=typeof raw==='string'&&raw.startsWith(MARK);
  const existing=present||marked||await O.hasSidecars(dbPath);
  if(!O.runtime()){if(existing)throw Error('telemetry_sqlite_runtime_required_after_migration');return null;}
  if(!existing&&!create)return null;
  if(!present){
    if(existing)throw Error('telemetry_sqlite_database_missing');
    const legacy=raw===null?defaults:JSON.parse(raw);
    validate(legacy,id);
    if(raw!==null){
      const backup=file+'.legacy-'+sourceHash(raw);
      if(!await O.exists(backup))await O.atomicWrite(backup,raw);
      else if(await fs.readFile(backup,'utf8')!==raw)throw Error('telemetry_sqlite_legacy_backup_mismatch');
    }
    await fs.mkdir(path.dirname(file),{recursive:true,mode:0o700});
    await O.publish(dbPath,DDL,db=>{
      const put=db.prepare('INSERT INTO identity VALUES (?,?)');
      for(const [k,v] of Object.entries({vault_hash:O.sha(vault),session_id:id,source_hash:sourceHash(raw)}))put.run(k,v);
      db.prepare('INSERT INTO session_state VALUES (1,0,?)').run(body(legacy));
      for(const c of legacy.chunks)setChunk(db,c);
    });
  }
  const db=await O.openExisting(dbPath);
  try{
    const meta=k=>db.prepare('SELECT value FROM identity WHERE key=?').get(k)?.value;
    if(db.prepare('PRAGMA user_version').get().user_version!==1||meta('vault_hash')!==O.sha(vault)||meta('session_id')!==id||!HASH.test(meta('source_hash')||''))
      throw Error('telemetry_sqlite_identity_mismatch');
    const marker=MARK+O.sha(vault+'\0'+id+'\0'+meta('source_hash'))+'\n';
    if(marked){if(raw!==marker)throw Error('telemetry_sqlite_marker_mismatch');}
    else{
      const row=db.prepare('SELECT revision FROM session_state WHERE singleton=1').get();
      // A published DB with an unchanged source may finish interrupted
      // migration. Never accept an old file restored after new writes.
      if(row?.revision!==0||sourceHash(raw)!==meta('source_hash'))throw Error('telemetry_sqlite_legacy_state_changed');
      await O.atomicWrite(file,marker);
    }
    return db;
  }catch(e){db.close();throw e;}
}
async function withDb(file,id,vault,defaults,work,options){
  return O.serial(file,async()=>{
    const db=await open(file,id,vault,defaults,options);
    if(!db)return null;
    try{return await work(db);}finally{db.close();}
  });
}
function remember(state){baselines.set(state,O.clone(state));return state;}
async function read(file,defaults,vault){
  return withDb(file,defaults.session_id,vault,defaults,db=>remember(readState(db,defaults.session_id).state));
}
// Three-way merge prevents a stale async ACK writer from erasing newly sealed
// chunks or vice versa. Conflicting edits to the same field fail closed.
function merge(base,proposed,current,field){
  if(eq(proposed,base))return current;
  if(eq(current,base)||eq(current,proposed))return proposed;
  const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  if(obj(base)&&obj(proposed)&&obj(current)){
    const out={};
    for(const k of new Set([...Object.keys(base),...Object.keys(proposed),...Object.keys(current)])){
      if(['__proto__','constructor','prototype'].includes(k))throw Error('telemetry_sqlite_unsafe_field');
      const v=merge(base[k],proposed[k],current[k],field+'.'+k);
      if(v!==undefined)out[k]=v;
    }
    return out;
  }
  throw Error('telemetry_sqlite_concurrent_state_conflict:'+field);
}
function combine(base,proposed,current){
  const without=s=>{const {chunks,updated_at_utc,...rest}=s;return rest;};
  const result=merge(without(base),without(proposed),without(current),'session');
  const by=s=>new Map(s.chunks.map(c=>[c.id,c]));
  const b=by(base),p=by(proposed),c=by(current);
  result.chunks=[];
  for(const id of new Set([...b.keys(),...p.keys(),...c.keys()])){
    // Chunks are immutable except their acknowledged status and future
    // additive metadata. A stale writer cannot delete an existing chunk.
    if(b.has(id)&&!p.has(id))throw Error('telemetry_sqlite_chunk_removal_refused');
    const v=merge(b.get(id),p.get(id),c.get(id),'chunk:'+id);
    if(v){
      const old=c.get(id);
      if(old&&(old.sha256!==v.sha256||old.bytes!==v.bytes||old.first_q!==v.first_q||old.last_q!==v.last_q))
        throw Error('telemetry_sqlite_chunk_identity_conflict');
      result.chunks.push(v);
    }
  }
  result.chunks.sort((a,b)=>Number(a.id)-Number(b.id));
  result.updated_at_utc=new Date().toISOString();
  return result;
}
async function write(file,state,vault){
  return withDb(file,state.session_id,vault,state,db=>{
    validate(state,state.session_id);
    const base=baselines.get(state);
    if(!base)throw Error('telemetry_sqlite_write_without_read');
    const updated=O.tx(db,()=>{
      const {state:current,revision}=readState(db,state.session_id);
      const next=combine(base,state,current);
      validate(next,state.session_id);
      const old=new Map(current.chunks.map(c=>[c.id,c]));
      for(const c of next.chunks)if(!eq(c,old.get(c.id)))setChunk(db,c);
      db.prepare('UPDATE session_state SET body=?,revision=? WHERE singleton=1').run(body(next),revision+1);
      return next;
    });
    for(const k of Object.keys(state))if(!Object.prototype.hasOwnProperty.call(updated,k))delete state[k];
    Object.assign(state,updated);remember(state);return true;
  });
}
function journalMeta(journal,id){
  if(!journal||journal.version!==1||journal.session_id!==id||!journal.groups||Array.isArray(journal.groups))
    throw Error('telemetry_sqlite_invalid_journal');
  const rows=[];
  for(const [stream,records] of Object.entries(journal.groups)){
    if(!STREAMS.includes(stream)||!Array.isArray(records)||!records.length)throw Error('telemetry_sqlite_invalid_journal_stream');
    let prevQ=0,prevSq=0;
    for(const r of records){
      if(!Number.isSafeInteger(r.q)||!Number.isSafeInteger(r.sq)||r.q<=prevQ||r.sq<=prevSq)
        throw Error('telemetry_sqlite_invalid_journal_sequence');
      prevQ=r.q;prevSq=r.sq;
    }
    rows.push([stream,records.length,records[0].q,prevQ,records[0].sq,prevSq]);
  }
  return {digest:O.sha(JSON.stringify(journal)),rows};
}
async function beginJournal(file,defaults,vault,journal){
  return withDb(file,defaults.session_id,vault,defaults,db=>O.tx(db,()=>{
    const m=journalMeta(journal,defaults.session_id);
    const active=db.prepare('SELECT digest FROM journal_intents WHERE completed_at IS NULL').get();
    if(active&&active.digest!==m.digest)throw Error('telemetry_sqlite_journal_conflict');
    const existing=db.prepare('SELECT digest FROM journal_intents WHERE digest=?').get(m.digest);
    if(!existing){
      db.prepare('INSERT INTO journal_intents VALUES (?,?,NULL)').run(m.digest,new Date().toISOString());
      const put=db.prepare('INSERT INTO stream_batches VALUES (?,?,?,?,?,?,?)');
      for(const row of m.rows)put.run(m.digest,...row);
    }
    return m.digest;
  }));
}
async function finishJournal(file,defaults,vault,journal){
  const m=journalMeta(journal,defaults.session_id);
  return withDb(file,defaults.session_id,vault,defaults,db=>O.tx(db,()=>{
    if(!db.prepare('SELECT digest FROM journal_intents WHERE digest=?').get(m.digest))throw Error('telemetry_sqlite_missing_journal_intent');
    db.prepare('UPDATE journal_intents SET completed_at=coalesce(completed_at,?) WHERE digest=?').run(new Date().toISOString(),m.digest);
    return true;
  }));
}
async function assertNoPending(file,defaults,vault){
  return withDb(file,defaults.session_id,vault,defaults,db=>{
    if(db.prepare('SELECT digest FROM journal_intents WHERE completed_at IS NULL').get())
      throw Error('telemetry_sqlite_pending_journal_payload_missing');
    return true;
  },{create:false});
}
module.exports={read,write,beginJournal,finishJournal,assertNoPending,dbFile,MARK,combine,journalMeta};

return module.exports; })();
const SnapshotQueue = (() => { const module = { exports: {} };
'use strict';
// Derived queue metadata; the archive files and validated server receipts
// remain authoritative. No note text, token or unscoped forensic file enters.
const path=require('node:path');
const fs=require('node:fs/promises');
const O=OperationalSqlite;
const NAME=/^learning-coach-(vault|scoped-recovery)-[A-Za-z0-9-]+\.jsonl\.gz$/;
const HASH=/^[a-f0-9]{64}$/;
const CHECK_MS=24*60*60*1000;
const DDL=[
'CREATE TABLE identity(key TEXT PRIMARY KEY,value TEXT NOT NULL) STRICT;',
'CREATE TABLE queue(name TEXT PRIMARY KEY,kind TEXT NOT NULL CHECK(kind IN (\'vault\',\'scoped-recovery\')),bytes INTEGER NOT NULL,mtime REAL NOT NULL,ctime REAL NOT NULL,present INTEGER NOT NULL DEFAULT 1,sha256 TEXT,client_id TEXT,endpoint TEXT,confirmed_at INTEGER,retry_at INTEGER NOT NULL DEFAULT 0,failures INTEGER NOT NULL DEFAULT 0,status TEXT NOT NULL DEFAULT \'pending\') STRICT;',
'CREATE INDEX queue_ready ON queue(present,status,retry_at,kind);',
'PRAGMA user_version=1;'
].join('\n');
class Queue {
  constructor(db,folder){this.db=db;this.folder=folder;}
  close(){this.db.close();}
  async reconcile(archives){
    const rows=[];
    for(const a of archives){
      const m=NAME.exec(a.name);if(!m)continue;
      const file=path.join(this.folder,a.name);
      if(path.resolve(a.filename)!==path.resolve(file))throw Error('snapshot_queue_path_mismatch');
      const s=await fs.lstat(file);
      if(!s.isFile()||s.isSymbolicLink()||s.size<=0)throw Error('snapshot_queue_invalid_file');
      rows.push({name:a.name,kind:m[1],bytes:s.size,mtime:s.mtimeMs,ctime:s.ctimeMs});
    }
    O.tx(this.db,()=>{
      // Mark missing files for diagnosis; never treat absence as confirmation.
      const current=new Map(this.db.prepare('SELECT * FROM queue WHERE present=1').all().map(r=>[r.name,r]));
      const names=new Set(rows.map(r=>r.name));
      const missing=this.db.prepare('UPDATE queue SET present=0 WHERE name=?');
      for(const name of current.keys())if(!names.has(name))missing.run(name);
      const get=this.db.prepare('SELECT * FROM queue WHERE name=?');
      const add=this.db.prepare('INSERT INTO queue(name,kind,bytes,mtime,ctime) VALUES (?,?,?,?,?)');
      const unchanged=this.db.prepare('UPDATE queue SET present=1 WHERE name=?');
      const changed=this.db.prepare("UPDATE queue SET bytes=?,mtime=?,ctime=?,present=1,sha256=NULL,client_id=NULL,endpoint=NULL,confirmed_at=NULL,retry_at=0,failures=0,status='pending' WHERE name=?");
      for(const r of rows){
        const old=current.get(r.name)||get.get(r.name);
        if(!old)add.run(r.name,r.kind,r.bytes,r.mtime,r.ctime);
        else if(old.bytes===r.bytes&&old.mtime===r.mtime&&old.ctime===r.ctime&&old.status!=='retired'){if(!old.present)unchanged.run(r.name);}
        else changed.run(r.bytes,r.mtime,r.ctime,r.name);
      }
    });
  }
  get(name){return this.db.prepare('SELECT * FROM queue WHERE name=? AND present=1').get(name);}
  confirmed(name,client,endpoint,now=Date.now()){
    const r=this.get(name);
    return !!(r&&r.status==='confirmed'&&r.client_id===client&&r.endpoint===endpoint&&HASH.test(r.sha256||'')&&
      Number.isSafeInteger(r.confirmed_at)&&r.confirmed_at<=now&&now-r.confirmed_at<CHECK_MS);
  }
  async ack(name,receipt,endpoint,now=Date.now()){
    const r=this.get(name);
    if(!r||!receipt||!HASH.test(receipt.sha256||'')||receipt.bytes!==r.bytes||
       typeof receipt.client_id!=='string'||!receipt.client_id||receipt.client_id.length>512||
       !['uploaded','duplicate_on_server','already_acknowledged_and_confirmed'].includes(receipt.status))
      throw Error('snapshot_queue_receipt_invalid');
    const s=await fs.lstat(path.join(this.folder,name));
    if(!s.isFile()||s.isSymbolicLink()||s.size!==r.bytes||s.mtimeMs!==r.mtime||s.ctimeMs!==r.ctime)
      throw Error('snapshot_queue_file_changed');
    this.db.prepare("UPDATE queue SET status='confirmed',sha256=?,client_id=?,endpoint=?,confirmed_at=?,retry_at=0,failures=0 WHERE name=?")
      .run(receipt.sha256,receipt.client_id,endpoint,now,name);
  }
  fail(name,retryAt){
    this.db.prepare("UPDATE queue SET status='retry',retry_at=?,failures=failures+1 WHERE name=? AND present=1").run(retryAt,name);
  }
  removed(name){this.db.prepare("UPDATE queue SET present=0,status='retired' WHERE name=?").run(name);}
  pendingCount(client,endpoint,now=Date.now()){
    // Acknowledgments are recent, exact local metadata and client scoped.
    // Missing non-retired items count as unresolved; their files are never deleted here.
    return this.db.prepare("SELECT count(*) AS n FROM queue WHERE status<>'retired' AND (present=0 OR status<>'confirmed' OR client_id IS NOT ? OR endpoint IS NOT ? OR confirmed_at>? OR confirmed_at<=?)").get(client||null,endpoint,now,now-CHECK_MS).n;
  }
}
async function open(folder,appId){
  const file=path.join(folder,'.snapshot-queue.sqlite3'),marker=file+'.initialized';
  const identity=O.sha(appId),present=await O.exists(file),marked=await O.exists(marker);
  const existing=present||marked||await O.hasSidecars(file);
  if(!O.runtime()){if(existing)throw Error('snapshot_queue_sqlite_runtime_required');return null;}
  if(!present){
    if(existing)throw Error('snapshot_queue_sqlite_missing');
    await O.publish(file,DDL,db=>db.prepare('INSERT INTO identity VALUES (?,?)').run('vault',identity));
  }
  const db=await O.openExisting(file);
  try{
    if(db.prepare('PRAGMA user_version').get().user_version!==1||
      db.prepare("SELECT value FROM identity WHERE key='vault'").get()?.value!==identity)throw Error('snapshot_queue_identity_mismatch');
    if(marked&&await fs.readFile(marker,'utf8')!==identity+'\n')throw Error('snapshot_queue_marker_mismatch');
    if(!marked)await O.atomicWrite(marker,identity+'\n');
    return new Queue(db,folder);
  }catch(e){db.close();throw e;}
}
module.exports={open,NAME,CHECK_MS};

return module.exports; })();
// ---- 90-telemetry-05-telemetry-subsystem.js ----
// ============================================================================
// Integrated PKM telemetry subsystem (derived from PKM Telemetry Logger 2.1.0)
// It runs under the standalone recorder host, independently of the course UI.
// ============================================================================
const IntegratedTelemetry = (() => {
/*
 * PKM Telemetry Logger v2.2.0 transport layer
 * Dual-stream research prototype for Obsidian.
 *
 * Stream A: compact forensic raw events for reconstruction.
 * Stream B: live semantic research events + episodes.
 * Session end: checkpoints, summary, and optional gzip compression.
 */

const {
  Plugin,
  PluginSettingTab,
  Setting,
  Notice,
  TFile,
  TFolder,
  MarkdownView,
  FileSystemAdapter,
  normalizePath,
  editorInfoField,
  apiVersion,
  Platform,
} = require('obsidian');
const { EditorView } = require('@codemirror/view');
const { Transaction } = require('@codemirror/state');

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { pipeline } = require('stream/promises');
const http = require('http');
const https = require('https');

const SCHEMA_VERSION = '2.0.0';

const DEFAULT_SETTINGS = {
  participantId: '',
  deviceId: '',
  vaultId: '',
  autoStart: true,

  // Health and storage
  heartbeatSeconds: 30,
  idleThresholdSeconds: 30,
  flushIntervalMs: 750,
  maxBufferedRecords: 25000,
  // Performance and durable storage limits.
  maxBufferedBytes: 8 * 1024 * 1024,
  maxLocalLogBytes: 100 * 1024 * 1024,
  minFreeDiskBytes: 500 * 1024 * 1024,
  compressForensicOnStop: true,
  keepPlainForensicAfterCompression: false,

  // Forensic stream
  captureKeyboard: true,
  capturePointer: true,
  capturePointerMove: true,
  pointerMoveSampleMs: 25,
  captureClipboardContent: true,
  captureRawMetadata: false,
  captureDocumentEveryTransaction: false,

  // Checkpoints
  captureFullContentInCheckpoints: true,
  activeFileCheckpointSeconds: 300,
  graphCheckpointSeconds: 900,

  // Live semantic aggregation
  editBurstGapMs: 800,
  scrollEpisodeGapMs: 450,
  restructuringGapMs: 5000,

  // Automatic server upload. Users never type a token.
  uploadEnabled: true,
  uploadOnSessionStop: true,
  uploadServerUrl: 'https://telemetry.biotron.ir/upload',
  uploadRegistrationUrl: 'https://telemetry.biotron.ir/register',
  uploadToken: '',
  uploadClientId: '',
  uploadRegisteredAtUtc: null,
  uploadTimeoutSeconds: 120,
  uploadChunkIntervalSeconds: 15,
  uploadChunkTargetBytes: 128 * 1024,

  // Persistent file dictionary
  fileIds: {},
  nextFileId: 1,
};

function makeId(prefix = 'id') {
  const raw = globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${raw}`;
}

function pad(value, length = 2) {
  return String(value).padStart(length, '0');
}

function compactDate(date = new Date()) {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function errorPayload(error) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack ?? null,
      cause: error.cause ? String(error.cause) : null,
    };
  }
  return { name: typeof error, message: String(error), stack: null, cause: null };
}

function safeStringify(value, pretty = false) {
  const seen = new WeakSet();
  return JSON.stringify(value, (_key, item) => {
    if (typeof item === 'bigint') return item.toString();
    if (item instanceof Error) return errorPayload(item);
    if (typeof item === 'object' && item !== null) {
      if (seen.has(item)) return '[Circular]';
      seen.add(item);
    }
    return item;
  }, pretty ? 2 : 0);
}


function sanitizeMultipartValue(value) {
  return String(value ?? '').replace(/[\r\n]/g, ' ');
}

function sanitizeMultipartFilename(value) {
  return path.basename(String(value ?? 'file.bin')).replace(/[\r\n\"]/g, '_');
}

async function writeRequestChunk(request, chunk) {
  if (request.write(chunk)) return;
  await new Promise((resolve, reject) => {
    const cleanup = () => {
      request.off('drain', onDrain);
      request.off('error', onError);
    };
    const onDrain = () => { cleanup(); resolve(); };
    const onError = (error) => { cleanup(); reject(error); };
    request.once('drain', onDrain);
    request.once('error', onError);
  });
}

async function gzipBuffer(buffer) {
  return await new Promise((resolve, reject) => {
    zlib.gzip(buffer, { level: 6 }, (error, compressed) => {
      if (error) reject(error);
      else resolve(compressed);
    });
  });
}

async function sha256(text) {
  try {
    const bytes = new TextEncoder().encode(text);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
  } catch (_error) {
    return null;
  }
}

function targetDescriptor(target) {
  if (!target || typeof target !== 'object' || target.nodeType !== 1) {
    return { tag: null, id: null, cls: [], role: null, semantic: null, text: null };
  }

  const element = target;
  const semanticCandidates = [
    ['.markdown-source-view', 'markdown_source_view'],
    ['.markdown-preview-view', 'markdown_reading_view'],
    ['.nav-file-title', 'file_explorer_file'],
    ['.nav-folder-title', 'file_explorer_folder'],
    ['.workspace-tab-header', 'workspace_tab'],
    ['.workspace-leaf', 'workspace_leaf'],
    ['.search-input-container', 'search_input'],
    ['.prompt-input', 'prompt_input'],
    ['.suggestion-item', 'suggestion_item'],
    ['.modal', 'modal'],
    ['.menu-item', 'menu_item'],
    ['.graph-view', 'graph_view'],
    ['.view-header', 'view_header'],
    ['.status-bar', 'status_bar'],
    ['.ribbon-action', 'ribbon_action'],
    ['.backlink-pane', 'backlink_pane'],
    ['.outgoing-link-pane', 'outgoing_link_pane'],
  ];

  let semantic = null;
  for (const [selector, label] of semanticCandidates) {
    try {
      if (element.closest(selector)) {
        semantic = label;
        break;
      }
    } catch (_error) {
      // Best effort across Obsidian versions.
    }
  }

  const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 240) || null;
  return {
    tag: element.tagName?.toLowerCase?.() ?? null,
    id: element.id || null,
    cls: Array.from(element.classList ?? []).slice(0, 12),
    role: element.getAttribute?.('role') ?? null,
    semantic,
    text,
  };
}

function multisetFrom(values) {
  const result = {};
  for (const value of values) result[value] = (result[value] ?? 0) + 1;
  return result;
}

function multisetDiff(before = {}, after = {}) {
  const added = [];
  const removed = [];
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const key of keys) {
    const delta = (after[key] ?? 0) - (before[key] ?? 0);
    if (delta > 0) added.push({ value: key, count: delta });
    if (delta < 0) removed.push({ value: key, count: -delta });
  }
  return { added, removed };
}

function normalizeMetadata(cache) {
  return {
    links: multisetFrom((cache?.links ?? []).map((item) => item.link)),
    embeds: multisetFrom((cache?.embeds ?? []).map((item) => item.link)),
    tags: multisetFrom((cache?.tags ?? []).map((item) => item.tag)),
    headings: multisetFrom((cache?.headings ?? []).map((item) => `${item.level}|${item.heading}`)),
    frontmatter: cache?.frontmatter ?? null,
  };
}

function cloneMetadata(cache) {
  if (!cache) return null;
  return {
    links: cache.links ?? [],
    embeds: cache.embeds ?? [],
    tags: cache.tags ?? [],
    headings: cache.headings ?? [],
    footnotes: cache.footnotes ?? [],
    footnoteRefs: cache.footnoteRefs ?? [],
    referenceLinks: cache.referenceLinks ?? [],
    sections: cache.sections ?? [],
    listItems: cache.listItems ?? [],
    frontmatter: cache.frontmatter ?? null,
    frontmatterPosition: cache.frontmatterPosition ?? null,
    frontmatterLinks: cache.frontmatterLinks ?? [],
    blocks: cache.blocks ?? {},
  };
}

class TelemetrySubsystem {
  constructor(host) {
    this.host = host;
    this.app = host.app;
    this.manifest = host.manifest;
  }

  async loadData() {
    return this.host.data?.telemetry ?? {};
  }

  async saveData(value) {
    this.host.data.telemetry = JSON.parse(JSON.stringify(value));
    await this.host.saveQueued(this.host.data);
  }

  registerEvent(ref) { return this.host.registerEvent(ref); }
  registerDomEvent(...args) { return this.host.registerDomEvent(...args); }
  registerEditorExtension(extension) { return this.host.registerEditorExtension(extension); }
  addCommand(command) { return this.host.addCommand(command); }
  addRibbonIcon(...args) { return this.host.addRibbonIcon(...args); }
  setResearchEnabled(enabled) {
    this.researchEnabled = Boolean(enabled);
    if (!this.researchEnabled) {
      this.stopPendingRetryWorker();
      for (const request of [...this.activeUploadRequests]) {
        try { request.destroy(new Error('research_disabled')); } catch (_error) {}
      }
    }
  }
  trackActiveUploadRequest(request) {
    this.activeUploadRequests.add(request);
    request.once('close', () => this.activeUploadRequests.delete(request));
    return request;
  }
  async onload() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, (await this.loadData()) ?? {});
    this.researchEnabled = this.host.owner?.settings?.researchEnabled !== false;
    this.migrateSettings();
    this.settings.deviceId ||= makeId('device');
    this.settings.vaultId ||= makeId('vault');
    // Participant IDs are generated locally and silently. This gives every install
    // a stable upload namespace without asking the learner to configure anything.
    if (!/^[A-Za-z0-9._-]+$/.test(String(this.settings.participantId || '')) ||
        (this.settings.participantId === 'P001' && !this.settings.uploadToken)) {
      this.settings.participantId = `P-${makeId('participant').replace(/[^A-Za-z0-9]/g, '').slice(-12)}`;
    }

    this.appInstanceId = makeId('app');
    this.isLogging = false;
    this.isStopping = false;
    this.unloaded = false;
    this.sessionId = null;
    this.sessionStartedUtc = null;
    this.sessionStartMonotonic = 0;
    this.globalSequence = 0;
    this.streamSequences = { forensic: 0, research: 0, episodes: 0, checkpoints: 0, errors: 0 };
    this.queue = [];
    this.flushTimer = null;
    this.flushPromise = null;
    this.droppedRecords = 0;
    this.uploadPromise = null;
    this.enrollmentPromise = null;
    this.liveUploadState = null;
    this.backgroundTransferTasks = new Set();
    this.pendingRetryTimer = null;
    this.pendingRetryInterval = null;
    this.pendingRetryInFlight = false;
    this.activeUploadRequests = new Set();

    this.heartbeatTimer = null;
    this.idleTimer = null;
    this.activeCheckpointTimer = null;
    this.graphCheckpointTimer = null;
    this.liveUploadTimer = null;
    this.settingsSaveTimer = null;
    this.checkpointTimers = new Map();
    this.graphDebounceTimer = null;

    this.leafIds = new WeakMap();
    this.nextLeafId = 1;
    this.metadataState = new Map();
    this.dirtyFiles = new Set();
    this.baselineFiles = new Set();
    this.lastEditorChangeAt = new Map();
    this.lastGraphCaptureAt = 0;
    this.lastInteractionT = 0;
    this.idleStartT = null;
    this.windowFocused = document.hasFocus();
    this.currentInactiveStartT = this.windowFocused ? null : 0;
    this.currentInactiveReason = this.windowFocused ? null : 'window_blur';

    this.activeVisit = null;
    this.noteVisitCounts = new Map();
    this.editBursts = new Map();
    this.scrollEpisode = null;
    this.restructuringEpisode = null;
    this.lastPointerMoveWrittenT = -Infinity;

    this.counts = {
      forensic: {}, research: {}, episodes: {}, checkpoints: {}, errors: {},
    };
    this.metrics = {
      active_ms: 0,
      idle_ms: 0,
      window_blur_ms: 0,
      inserted_chars: 0,
      deleted_chars: 0,
      edit_operations: 0,
      notes_opened: 0,
      unique_notes_opened: new Set(),
      links_added: 0,
      links_removed: 0,
      files_created: 0,
      files_deleted: 0,
      files_renamed_or_moved: 0,
    };
    this.graphStartStats = null;
    this.graphEndStats = null;

    this.registerCodeMirrorTelemetry();
    this.registerWorkspaceEvents();
    this.registerMetadataEvents();
    this.registerGlobalDomEvents(window);

    this.app.workspace.onLayoutReady(async () => {
      if (this.unloaded) return;
      this.registerVaultEvents();
      await this.persistSettings();
      // The standalone recorder host starts capture and the upload worker after
      // layout-ready; this subsystem only binds events.

    });
  }

  onunload() {
    this.unloaded = true;
    this.stopPendingRetryWorker();
    void this.stopLogging('plugin_unload');
  }

  startPendingRetryWorker() {
    if (!this.researchEnabled) return;
    if (this.pendingRetryTimer) window.clearTimeout(this.pendingRetryTimer);
    if (this.pendingRetryInterval) window.clearInterval(this.pendingRetryInterval);

    const kick = () => {
      if (this.unloaded || !this.settings.uploadEnabled) return;
      void this.runPendingRetryCycle();
    };

    // Fast recovery after opening the originating Vault.
    this.pendingRetryTimer = window.setTimeout(kick, 2500);
    // Keep trying while Obsidian stays open; one transient outage must not postpone
    // recovery until another application restart.
    this.pendingRetryInterval = window.setInterval(kick, 30000);

    if (!this.pendingRetryOnlineHandler) {
      this.pendingRetryOnlineHandler = () => kick();
      window.addEventListener('online', this.pendingRetryOnlineHandler);
    }
  }

  stopPendingRetryWorker() {
    if (this.pendingRetryTimer) window.clearTimeout(this.pendingRetryTimer);
    if (this.pendingRetryInterval) window.clearInterval(this.pendingRetryInterval);
    this.pendingRetryTimer = null;
    this.pendingRetryInterval = null;
    if (this.pendingRetryOnlineHandler) {
      window.removeEventListener('online', this.pendingRetryOnlineHandler);
      this.pendingRetryOnlineHandler = null;
    }
  }

  async runPendingRetryCycle() {
    if (!this.researchEnabled || this.pendingRetryInFlight || this.unloaded) return;
    this.pendingRetryInFlight = true;
    try {
      await this.ensureUploadCredential();
      await this.retryPendingUploads({ showNotice: false });
    } catch (error) {
      console.error('[Markdown Learning Coach / Telemetry] Pending upload retry cycle failed; another retry is scheduled.', error);
    } finally {
      this.pendingRetryInFlight = false;
    }
  }

  migrateSettings() {
    // Upload configuration is application-managed by the integrated telemetry subsystem.
    this.settings.uploadEnabled = true;
    this.settings.uploadOnSessionStop = true;
    this.settings.uploadServerUrl = 'https://telemetry.biotron.ir/upload';
    this.settings.uploadRegistrationUrl = 'https://telemetry.biotron.ir/register';
    // v5.8 could contain a manually entered shared/master token. Never carry such
    // a credential into the automatic-enrollment design.
    if (this.settings.uploadToken && !this.settings.uploadClientId) {
      this.settings.uploadToken = '';
      this.settings.uploadRegisteredAtUtc = null;
    }
    this.settings.fileIds = this.settings.fileIds ?? {};
    let next = Number(this.settings.nextFileId) || 1;
    const migrated = {};
    for (const filePath of Object.keys(this.settings.fileIds)) {
      const existing = this.settings.fileIds[filePath];
      if (Number.isInteger(existing) && existing > 0) {
        migrated[filePath] = existing;
        next = Math.max(next, existing + 1);
      } else {
        migrated[filePath] = next++;
      }
    }
    this.settings.fileIds = migrated;
    this.settings.nextFileId = next;
  }

  get logRoot() {
    return normalizePath(`${this.app.vault.configDir}/plugins/${this.manifest.id}/logs`);
  }

  streamPath(stream, sessionId = this.sessionId) {
    const session = sessionId ?? 'no-session';
    const names = {
      forensic: `forensic-raw-${session}.jsonl`,
      research: `research-events-${session}.jsonl`,
      episodes: `research-episodes-${session}.jsonl`,
      checkpoints: `checkpoints-${session}.jsonl`,
      errors: `errors-${session}.jsonl`,
    };
    return normalizePath(`${this.logRoot}/${names[stream]}`);
  }

  sessionPath(sessionId = this.sessionId) {
    return normalizePath(`${this.logRoot}/session-${sessionId}.json`);
  }

  summaryPath(sessionId = this.sessionId) {
    return normalizePath(`${this.logRoot}/summary-${sessionId}.json`);
  }

  uploadStatusPath(sessionId = this.sessionId) {
    return normalizePath(`${this.logRoot}/upload-status-${sessionId}.json`);
  }

  elapsedMs() {
    return Math.max(0, Math.round((performance.now() - this.sessionStartMonotonic) * 10) / 10);
  }

  nextSequence(stream) {
    this.globalSequence += 1;
    this.streamSequences[stream] = (this.streamSequences[stream] ?? 0) + 1;
    return { q: this.globalSequence, sq: this.streamSequences[stream] };
  }

  count(stream, eventName) {
    const group = this.counts[stream] ?? (this.counts[stream] = {});
    group[eventName] = (group[eventName] ?? 0) + 1;
  }

  async ensureFolder(folderPath) {
    const adapter = this.app.vault.adapter;
    const normalized = normalizePath(folderPath);
    const parts = normalized.split('/').filter(Boolean);
    let current = normalized.startsWith('/') ? '/' : '';
    for (const part of parts) {
      current = current ? normalizePath(`${current}/${part}`) : part;
      if (!(await adapter.exists(current))) {
        try {
          await adapter.mkdir(current);
        } catch (error) {
          if (!(await adapter.exists(current))) throw error;
        }
      }
    }
  }

  async persistSettings() {
    await this.saveData(this.settings);
  }

  scheduleSettingsSave() {
    window.clearTimeout(this.settingsSaveTimer);
    this.settingsSaveTimer = window.setTimeout(() => {
      void this.persistSettings().catch((error) => this.captureError('settings_save_failed', error));
    }, 750);
  }

  getFileId(fileOrPath) {
    const filePath = typeof fileOrPath === 'string' ? fileOrPath : fileOrPath?.path;
    if (!filePath) return null;
    if (!this.settings.fileIds[filePath]) {
      this.settings.fileIds[filePath] = this.settings.nextFileId++;
      this.scheduleSettingsSave();
    }
    return this.settings.fileIds[filePath];
  }

  migrateFileId(oldPath, newPath) {
    const id = this.settings.fileIds[oldPath] ?? this.settings.nextFileId++;
    delete this.settings.fileIds[oldPath];
    this.settings.fileIds[newPath] = id;
    this.scheduleSettingsSave();
    return id;
  }

  getLeafId(leaf) {
    if (!leaf) return null;
    if (!this.leafIds.has(leaf)) this.leafIds.set(leaf, this.nextLeafId++);
    return this.leafIds.get(leaf);
  }

  fileContext(fileOrPath) {
    const file = typeof fileOrPath === 'string' ? this.app.vault.getAbstractFileByPath(fileOrPath) : fileOrPath;
    const filePath = typeof fileOrPath === 'string' ? fileOrPath : file?.path;
    if (!filePath) return { f: null, path: null };
    const context = { f: this.getFileId(filePath), path: filePath };
    if (file instanceof TFile) {
      context.ext = file.extension;
      context.size = file.stat?.size ?? null;
      context.mtime = file.stat?.mtime ?? null;
    }
    if (file instanceof TFolder) context.folder = true;
    return context;
  }

  leafContext(leaf) {
    const view = leaf?.view;
    const file = view?.file instanceof TFile ? view.file : null;
    return {
      l: this.getLeafId(leaf),
      vt: view?.getViewType?.() ?? null,
      vm: view instanceof MarkdownView ? view.getMode() : null,
      ...this.fileContext(file),
    };
  }

  buildCompactRecord(stream, eventName, category, source, payload = {}, context = {}, sourceRange = null) {
    const seq = this.nextSequence(stream);
    const record = {
      v: 2,
      q: seq.q,
      sq: seq.sq,
      t: this.elapsedMs(),
      e: eventName,
      c: category,
      s: source,
    };
    if (context.f != null) record.f = context.f;
    if (context.l != null) record.l = context.l;
    if (context.path != null && stream !== 'forensic') record.path = context.path;
    if (sourceRange) record.src = sourceRange;
    if (payload && Object.keys(payload).length) record.x = payload;
    return record;
  }

  logForensic(category, eventName, source, payload = {}, context = {}) {
    if (this.qualityCaptureSealed) return null;
    if (!this.researchEnabled && category !== 'logger') return null;
    if (!this.isLogging && category !== 'logger' && category !== 'error') return null;
    const record = this.buildCompactRecord('forensic', eventName, category, source, payload, context);
    this.count('forensic', eventName);
    if (this.enqueue('forensic', record) === false) return null;
    return record.q;
  }

  logResearch(eventName, payload = {}, context = {}, sourceRange = null) {
    if (this.qualityCaptureSealed) return null;
    if (!this.researchEnabled || !this.isLogging) return null;
    const record = this.buildCompactRecord('research', eventName, 'research', 'derived_live', payload, context, sourceRange);
    this.count('research', eventName);
    if (this.enqueue('research', record) === false) return null;
    return record.q;
  }

  logEpisode(eventName, startT, endT, payload = {}, context = {}, sourceRange = null) {
    if (this.qualityCaptureSealed) return null;
    if (!this.researchEnabled || !this.isLogging) return null;
    const seq = this.nextSequence('episodes');
    const record = {
      v: 2,
      q: seq.q,
      sq: seq.sq,
      t0: Math.round(startT * 10) / 10,
      t1: Math.round(endT * 10) / 10,
      dur: Math.max(0, Math.round((endT - startT) * 10) / 10),
      e: eventName,
    };
    if (context.f != null) record.f = context.f;
    if (context.path != null) record.path = context.path;
    if (sourceRange) record.src = sourceRange;
    if (payload && Object.keys(payload).length) record.x = payload;
    this.count('episodes', eventName);
    if (this.enqueue('episodes', record) === false) return null;
    return record.q;
  }

  logCheckpoint(eventName, payload = {}, context = {}) {
    if (this.qualityCaptureSealed) return null;
    if (!this.researchEnabled || !this.isLogging) return null;
    const record = this.buildCompactRecord('checkpoints', eventName, 'checkpoint', 'derived', payload, context);
    this.count('checkpoints', eventName);
    if (this.enqueue('checkpoints', record) === false) return null;
    return record.q;
  }

  enqueue(stream, record) {
    if (this.queue.length >= this.settings.maxBufferedRecords) {
      this.droppedRecords += 1;
      return;
    }
    this.queue.push({ stream, record });
    if (!this.flushTimer) {
      this.flushTimer = window.setTimeout(() => {
        this.flushTimer = null;
        void this.flush();
      }, Math.max(100, this.settings.flushIntervalMs));
    }
  }

  async appendText(filePath, text) {
    const adapter = this.app.vault.adapter;
    if (!(await adapter.exists(filePath))) {
      await adapter.write(filePath, text);
      return;
    }
    if (typeof adapter.append === 'function') {
      await adapter.append(filePath, text);
      return;
    }
    const previous = await adapter.read(filePath);
    await adapter.write(filePath, previous + text);
  }

  async flush() {
    if (this.flushPromise) return this.flushPromise;
    if (!this.queue.length && !this.droppedRecords) return;

    this.flushPromise = (async () => {
      await this.ensureFolder(this.logRoot);
      const batch = this.queue.splice(0, this.queue.length);
      if (this.droppedRecords > 0) {
        const count = this.droppedRecords;
        this.droppedRecords = 0;
        const seq = this.nextSequence('errors');
        batch.unshift({
          stream: 'errors',
          record: {
            v: 2, q: seq.q, sq: seq.sq, t: this.elapsedMs(), e: 'records_dropped', c: 'error', s: 'logger',
            x: { count, max_buffered_records: this.settings.maxBufferedRecords },
          },
        });
        this.count('errors', 'records_dropped');
      }

      const groups = new Map();
      for (const item of batch) {
        if (!groups.has(item.stream)) groups.set(item.stream, []);
        groups.get(item.stream).push(item.record);
      }

      try {
        let forensicContentForUpload = null;
        for (const [stream, records] of groups) {
          const content = `${records.map((record) => safeStringify(record)).join('\n')}\n`;
          await this.appendText(this.streamPath(stream), content);
          if (stream === 'forensic') forensicContentForUpload = content;
        }
        // Network transfer is never awaited by the local flush. We only stage bytes
        // after the local append succeeds, so the local files remain the source of truth.
        if (forensicContentForUpload) this.stageLiveForensicUpload(forensicContentForUpload);
      } catch (error) {
        this.queue.unshift(...batch);
        console.error('[Markdown Learning Coach / Telemetry] Flush failed', error);
      } finally {
        }
    })();

    try {
      await this.flushPromise;
    } finally {
      this.flushPromise = null;
      if (this.queue.length) window.setTimeout(() => void this.flush(), 250);
    }
  }

  createLiveUploadState(sessionId, participantId) {
    return {
      sessionId,
      participantId,
      pending: [],
      pendingBytes: 0,
      nextChunkId: 1,
      chain: Promise.resolve(),
      failed: false,
      lastError: null,
      uploadedChunks: 0,
    };
  }

  stageLiveForensicUpload(content) {
    const state = this.liveUploadState;
    if (!state || state.sessionId !== this.sessionId || !this.settings.uploadEnabled) return;
    state.pending.push(content);
    state.pendingBytes += Buffer.byteLength(content, 'utf8');
    if (state.pendingBytes >= Math.max(16 * 1024, Number(this.settings.uploadChunkTargetBytes) || 128 * 1024)) {
      this.queueLiveForensicChunk(state, 'size');
    }
  }

  queueLiveForensicChunk(state, reason = 'interval') {
    if (!state || !state.pending.length) return state?.chain ?? Promise.resolve();
    const text = state.pending.join('');
    state.pending = [];
    state.pendingBytes = 0;
    const chunkId = String(state.nextChunkId++).padStart(8, '0');
    state.chain = state.chain.then(async () => {
      try {
        await this.uploadForensicChunk(state.participantId, state.sessionId, chunkId, text, reason);
        state.uploadedChunks += 1;
      } catch (error) {
        state.failed = true;
        state.lastError = errorPayload(error);
        console.error(`[Markdown Learning Coach / Telemetry] Live forensic chunk ${chunkId} failed; final upload will fall back to the local session file.`, error);
      }
    });
    return state.chain;
  }

  normalizeChunkUploadUrl() {
    const url = this.normalizeUploadUrl();
    url.pathname = '/upload/chunk';
    return url;
  }

  normalizeFinalizeUploadUrl() {
    const url = this.normalizeUploadUrl();
    url.pathname = '/upload/finalize';
    return url;
  }

  async postGzipChunk(url, participantId, sessionId, chunkId, compressed) {
    if (!this.researchEnabled) throw new Error('research_disabled');
    const token = await this.ensureUploadCredential();
    const transport = url.protocol === 'https:' ? https : http;
    let request;
    const responsePromise = new Promise((resolve, reject) => {
      request = transport.request(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/gzip',
          'Content-Length': String(compressed.length),
          'X-Participant-Id': sanitizeMultipartValue(participantId),
          'X-Session-Id': sanitizeMultipartValue(sessionId),
          'X-Chunk-Id': sanitizeMultipartValue(chunkId),
          'User-Agent': `Markdown-Learning-Coach/${this.manifest.version}`,
        },
      }, (response) => {
        const chunks = [];
        let length = 0;
        response.on('data', (chunk) => {
          if (length < 1024 * 1024) {
            chunks.push(chunk);
            length += chunk.length;
          }
        });
        response.on('end', () => resolve({
          status: response.statusCode ?? 0,
          body: Buffer.concat(chunks).toString('utf8').slice(0, 1024 * 1024),
        }));
      });
      this.trackActiveUploadRequest(request);
      request.on('error', reject);
      request.setTimeout(Math.max(10, Number(this.settings.uploadTimeoutSeconds) || 120) * 1000, () => {
        request.destroy(new Error('Live telemetry chunk upload timed out.'));
      });
    });
    request.end(compressed);
    const response = await responsePromise;
    if (response.status < 200 || response.status >= 300) {
      const error = new Error(`Chunk upload failed with HTTP ${response.status}: ${response.body.slice(0, 1000)}`);
      error.httpStatus = response.status;
      throw error;
    }
    return response;
  }

  async uploadForensicChunk(participantId, sessionId, chunkId, text, _reason) {
    if (!text) return true;
    const compressed = await gzipBuffer(Buffer.from(text, 'utf8'));
    const url = this.normalizeChunkUploadUrl();
    try {
      await this.postGzipChunk(url, participantId, sessionId, chunkId, compressed);
    } catch (error) {
      if (error?.httpStatus !== 401) throw error;
      await this.resetUploadCredential();
      await this.ensureUploadCredential();
      await this.postGzipChunk(url, participantId, sessionId, chunkId, compressed);
    }
    return true;
  }

  async collectSessionFinalBundleFiles(sessionId) {
    const adapter = this.app.vault.adapter;
    if (!(adapter instanceof FileSystemAdapter)) {
      throw new Error('Server upload requires Obsidian Desktop with FileSystemAdapter.');
    }
    const relativePaths = [
      this.summaryPath(sessionId),
      this.streamPath('research', sessionId),
      this.streamPath('episodes', sessionId),
      this.streamPath('checkpoints', sessionId),
      this.streamPath('errors', sessionId),
      this.sessionPath(sessionId),
    ];
    const files = [];
    for (const relativePath of relativePaths) {
      if (!(await adapter.exists(relativePath))) continue;
      const fullPath = path.join(adapter.getBasePath(), relativePath);
      const stat = await fs.promises.stat(fullPath);
      if (stat.isFile()) files.push({ relativePath, fullPath, filename: path.basename(relativePath), size: stat.size });
    }
    return files;
  }

  async uploadFinalBundle(sessionId, participantId) {
    const files = await this.collectSessionFinalBundleFiles(sessionId);
    const url = this.normalizeFinalizeUploadUrl();
    try {
      return await this.postMultipartSession(url, participantId, sessionId, files);
    } catch (error) {
      if (error?.httpStatus !== 401) throw error;
      await this.resetUploadCredential();
      await this.ensureUploadCredential();
      return await this.postMultipartSession(url, participantId, sessionId, files);
    }
  }

  scheduleBackgroundSessionTransfer(sessionId, participantId, state) {
    if (!this.researchEnabled) return;
    const task = (async () => {
      try {
        let previous = {};
        try {
          const adapter = this.app.vault.adapter;
          const statusPath = this.uploadStatusPath(sessionId);
          if (await adapter.exists(statusPath)) previous = JSON.parse(await adapter.read(statusPath));
        } catch (_error) { previous = {}; }
        await this.writeUploadStatus(sessionId, {
          participant_id: participantId,
          server_url: this.settings.uploadServerUrl,
          status: 'uploading',
          attempt_count: (Number(previous.attempt_count) || 0) + 1,
          last_attempt_utc: new Date().toISOString(),
          last_error: null,
        });
        if (state) {
          this.queueLiveForensicChunk(state, 'session_end');
          await state.chain;
        }

        if (state?.failed) {
          // Network failed during live chunks. Compress locally in the background and
          // fall back to one complete multipart request; local data is never deleted.
          if (this.settings.compressForensicOnStop) {
            await this.compressForensicFile(sessionId, { captureError: false });
          }
          await this.uploadSession(sessionId, participantId, { showNotice: false });
        } else {
          // Normal fast path: forensic data has already travelled in gzip chunks.
          // Send all small final files together in one request, and let the server
          // concatenate the gzip members into the final forensic .jsonl.gz file.
          await this.uploadFinalBundle(sessionId, participantId);
          await this.writeUploadStatus(sessionId, {
            participant_id: participantId,
            server_url: this.settings.uploadServerUrl,
            status: 'uploaded',
            uploaded_at_utc: new Date().toISOString(),
            response_status: 200,
            response_body: safeStringify({ mode: 'chunked', live_chunks: state?.uploadedChunks ?? 0 }),
            last_error: null,
          });
          if (this.settings.compressForensicOnStop) {
            await this.compressForensicFile(sessionId, { captureError: false });
          }
        }
      } catch (error) {
        await this.writeUploadStatus(sessionId, {
          participant_id: participantId,
          server_url: this.settings.uploadServerUrl,
          status: 'failed',
          last_attempt_utc: new Date().toISOString(),
          last_error: errorPayload(error),
        }).catch(() => {});
        console.error(`[Markdown Learning Coach / Telemetry] Background session transfer failed for ${sessionId}; it will retry next launch.`, error);
      }
    })();
    this.backgroundTransferTasks.add(task);
    void task.finally(() => this.backgroundTransferTasks.delete(task));
  }

  async writeUploadStatus(sessionId, patch = {}) {
    if (!sessionId) return;
    const adapter = this.app.vault.adapter;
    const statusPath = this.uploadStatusPath(sessionId);
    let previous = {};
    try {
      if (await adapter.exists(statusPath)) previous = JSON.parse(await adapter.read(statusPath));
    } catch (_error) {
      previous = {};
    }
    const pick = (key, fallback) => Object.prototype.hasOwnProperty.call(patch, key)
      ? patch[key]
      : (Object.prototype.hasOwnProperty.call(previous, key) ? previous[key] : fallback);
    const data = {
      schema_version: '1.0.0',
      participant_id: pick('participant_id', this.settings.participantId),
      session_id: sessionId,
      server_url: pick('server_url', this.settings.uploadServerUrl),
      status: pick('status', 'pending'),
      attempt_count: pick('attempt_count', 0),
      last_attempt_utc: pick('last_attempt_utc', null),
      uploaded_at_utc: pick('uploaded_at_utc', null),
      files: pick('files', []),
      response_status: pick('response_status', null),
      response_body: pick('response_body', null),
      transport_version: pick('transport_version', null),
      shutdown_local_finalize_ms: pick('shutdown_local_finalize_ms', null),
      bytes_uploaded: pick('bytes_uploaded', null),
      http_requests: pick('http_requests', null),
      last_error: pick('last_error', null),
    };
    await adapter.write(statusPath, safeStringify(data, true));
  }

  async collectSessionUploadFiles(sessionId) {
    const adapter = this.app.vault.adapter;
    if (!(adapter instanceof FileSystemAdapter)) {
      throw new Error('Server upload requires Obsidian Desktop with FileSystemAdapter.');
    }

    // Upload data files first and the session manifest last. On the server,
    // the manifest can therefore act as a practical completion marker.
    const relativePaths = [
      this.summaryPath(sessionId),
      this.streamPath('research', sessionId),
      this.streamPath('episodes', sessionId),
      this.streamPath('checkpoints', sessionId),
      this.streamPath('errors', sessionId),
    ];

    const forensicPlain = this.streamPath('forensic', sessionId);
    const forensicGzip = `${forensicPlain}.gz`;
    if (await adapter.exists(forensicGzip)) relativePaths.push(forensicGzip);
    else relativePaths.push(forensicPlain);
    relativePaths.push(this.sessionPath(sessionId));

    const files = [];
    for (const relativePath of relativePaths) {
      if (!(await adapter.exists(relativePath))) continue;
      const fullPath = path.join(adapter.getBasePath(), relativePath);
      const stat = await fs.promises.stat(fullPath);
      if (!stat.isFile()) continue;
      files.push({
        relativePath,
        fullPath,
        filename: path.basename(relativePath),
        size: stat.size,
      });
    }

    if (!files.some((file) => file.relativePath === this.sessionPath(sessionId))) {
      throw new Error(`Session manifest not found for ${sessionId}.`);
    }
    if (!files.some((file) => file.relativePath === this.summaryPath(sessionId))) {
      throw new Error(`Session summary not found for ${sessionId}; stop the session before uploading.`);
    }
    return files;
  }

  normalizeRegistrationUrl() {
    const raw = String(this.settings.uploadRegistrationUrl ?? '').trim();
    if (!raw) throw new Error('Registration server URL is empty.');
    const url = new URL(raw);
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Registration URL must use HTTP or HTTPS.');
    const localHttp = url.protocol === 'http:' && ['127.0.0.1', 'localhost', '::1'].includes(url.hostname);
    if (url.protocol !== 'https:' && !localHttp) throw new Error('Remote registration URL must use HTTPS.');
    if (!url.pathname || url.pathname === '/') url.pathname = '/register';
    return url;
  }

  async postJson(url, payload, extraHeaders = {}) {
    if (!this.researchEnabled) throw new Error('research_disabled');
    const body = Buffer.from(JSON.stringify(payload), 'utf8');
    const transport = url.protocol === 'https:' ? https : http;
    let request;
    const responsePromise = new Promise((resolve, reject) => {
      request = transport.request(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': String(body.length),
          'User-Agent': `Markdown-Learning-Coach/${this.manifest.version}`,
          ...extraHeaders,
        },
      }, (response) => {
        const chunks = [];
        let length = 0;
        response.on('data', (chunk) => {
          if (length < 1024 * 1024) {
            chunks.push(chunk);
            length += chunk.length;
          }
        });
        response.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8').slice(0, 1024 * 1024);
          let json = null;
          try { json = text ? JSON.parse(text) : null; } catch (_error) { json = null; }
          resolve({ status: response.statusCode ?? 0, body: text, json });
        });
      });
      this.trackActiveUploadRequest(request);
      request.on('error', reject);
      request.setTimeout(Math.max(10, Number(this.settings.uploadTimeoutSeconds) || 120) * 1000, () => {
        request.destroy(new Error('Registration request timed out.'));
      });
    });
    request.end(body);
    const response = await responsePromise;
    if (response.status < 200 || response.status >= 300) {
      const error = new Error(`Registration failed with HTTP ${response.status}: ${response.body.slice(0, 1000)}`);
      error.httpStatus = response.status;
      throw error;
    }
    return response;
  }

  async ensureUploadCredential() {
    if (!this.researchEnabled) throw new Error('research_disabled');
    const existing = String(this.settings.uploadToken ?? '').trim();
    if (existing) return existing;
    if (this.enrollmentPromise) return await this.enrollmentPromise;

    this.enrollmentPromise = (async () => {
      const url = this.normalizeRegistrationUrl();
      const response = await this.postJson(url, {
        install_id: this.settings.deviceId,
        participant_id: this.settings.participantId,
        plugin_id: this.manifest.id,
        plugin_version: this.manifest.version,
      });
      const token = String(response.json?.token ?? '').trim();
      if (!token) throw new Error('Registration succeeded but the server did not return an upload token.');
      const clientId = String(response.json?.client_id ?? '').trim();
      const participantId = String(response.json?.participant_id ?? '').trim();
      if (participantId && /^[A-Za-z0-9._-]+$/.test(participantId)) this.settings.participantId = participantId;
      this.settings.uploadToken = token;
      this.settings.uploadClientId = clientId;
      this.settings.uploadRegisteredAtUtc = new Date().toISOString();
      await this.persistSettings();
      return token;
    })();

    try {
      return await this.enrollmentPromise;
    } finally {
      this.enrollmentPromise = null;
    }
  }

  async resetUploadCredential() {
    this.settings.uploadToken = '';
    this.settings.uploadClientId = '';
    this.settings.uploadRegisteredAtUtc = null;
    await this.persistSettings();
  }

  normalizeUploadUrl() {
    const raw = String(this.settings.uploadServerUrl ?? '').trim();
    if (!raw) throw new Error('Upload server URL is empty.');
    const url = new URL(raw);
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Upload URL must use HTTP or HTTPS.');
    const localHttp = url.protocol === 'http:' && ['127.0.0.1', 'localhost', '::1'].includes(url.hostname);
    if (url.protocol !== 'https:' && !localHttp) throw new Error('Remote upload URL must use HTTPS.');
    if (!url.pathname || url.pathname === '/') url.pathname = '/upload';
    return url;
  }

  async postMultipartSession(url, participantId, sessionId, files) {
    if (!this.researchEnabled) throw new Error('research_disabled');
    const token = await this.ensureUploadCredential();

    const boundary = `----PKMTelemetry${makeId('upload').replace(/[^A-Za-z0-9]/g, '')}`;
    const participantPart = Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name=\"participant_id\"\r\n\r\n${sanitizeMultipartValue(participantId)}\r\n`,
      'utf8',
    );
    const sessionPart = Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name=\"session_id\"\r\n\r\n${sanitizeMultipartValue(sessionId)}\r\n`,
      'utf8',
    );
    const fileHeaders = files.map((file) => Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name=\"files\"; filename=\"${sanitizeMultipartFilename(file.filename)}\"\r\nContent-Type: application/octet-stream\r\n\r\n`,
      'utf8',
    ));
    const betweenFile = Buffer.from('\r\n', 'utf8');
    const closing = Buffer.from(`--${boundary}--\r\n`, 'utf8');
    const contentLength = participantPart.length
      + sessionPart.length
      + files.reduce((sum, file, index) => sum + fileHeaders[index].length + file.size + betweenFile.length, 0)
      + closing.length;

    const transport = url.protocol === 'https:' ? https : http;
    let request;
    const responsePromise = new Promise((resolve, reject) => {
      request = transport.request(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': `multipart/form-data; boundary=${boundary}`,
          'Content-Length': String(contentLength),
          'User-Agent': `Markdown-Learning-Coach/${this.manifest.version}`,
        },
      }, (response) => {
        const chunks = [];
        let length = 0;
        response.on('data', (chunk) => {
          if (length < 1024 * 1024) {
            chunks.push(chunk);
            length += chunk.length;
          }
        });
        response.on('end', () => {
          resolve({
            status: response.statusCode ?? 0,
            body: Buffer.concat(chunks).toString('utf8').slice(0, 1024 * 1024),
          });
        });
      });
      this.trackActiveUploadRequest(request);
      request.on('error', reject);
      request.setTimeout(Math.max(10, Number(this.settings.uploadTimeoutSeconds) || 120) * 1000, () => {
        request.destroy(new Error('Upload request timed out.'));
      });
    });

    await writeRequestChunk(request, participantPart);
    await writeRequestChunk(request, sessionPart);
    for (let index = 0; index < files.length; index += 1) {
      await writeRequestChunk(request, fileHeaders[index]);
      const stream = fs.createReadStream(files[index].fullPath);
      for await (const chunk of stream) await writeRequestChunk(request, chunk);
      await writeRequestChunk(request, betweenFile);
    }
    request.end(closing);

    const response = await responsePromise;
    if (response.status < 200 || response.status >= 300) {
      const error = new Error(`Upload failed with HTTP ${response.status}: ${response.body.slice(0, 1000)}`);
      error.httpStatus = response.status;
      throw error;
    }
    return response;
  }

  async uploadSession(sessionId = this.sessionId, participantId = this.settings.participantId, { showNotice = true } = {}) {
    if (!this.researchEnabled) throw new Error('research_disabled');
    if (!sessionId) throw new Error('No session is available to upload.');
    if (!this.settings.uploadEnabled) throw new Error('Server upload is disabled in settings.');
    if (!/^[A-Za-z0-9._-]+$/.test(String(participantId))) throw new Error('Participant ID for server upload may only contain letters, numbers, dot, underscore, and hyphen.');
    if (!/^[A-Za-z0-9._-]+$/.test(String(sessionId))) throw new Error('Session ID contains unsupported characters for server upload.');

    if (this.uploadPromise) {
      try { await this.uploadPromise; } catch (_error) { /* Previous upload failure must not block a retry. */ }
    }
    this.uploadPromise = (async () => {
      const url = this.normalizeUploadUrl();
      const files = await this.collectSessionUploadFiles(sessionId);
      const adapter = this.app.vault.adapter;
      const statusPath = this.uploadStatusPath(sessionId);
      let previous = {};
      try {
        if (await adapter.exists(statusPath)) previous = JSON.parse(await adapter.read(statusPath));
      } catch (_error) {
        previous = {};
      }
      const attemptCount = (Number(previous.attempt_count) || 0) + 1;
      await this.writeUploadStatus(sessionId, {
        participant_id: participantId,
        server_url: url.toString(),
        status: 'uploading',
        attempt_count: attemptCount,
        last_attempt_utc: new Date().toISOString(),
        files: files.map((file) => file.filename),
        response_status: null,
        response_body: null,
        last_error: null,
      });

      try {
        // Fallback/retry uses one multipart request for the whole session instead of
        // six sequential HTTPS handshakes. The server already accepts multiple files.
        let response;
        try {
          response = await this.postMultipartSession(url, participantId, sessionId, files);
        } catch (error) {
          if (error?.httpStatus !== 401) throw error;
          await this.resetUploadCredential();
          await this.ensureUploadCredential();
          response = await this.postMultipartSession(url, participantId, sessionId, files);
        }
        await this.writeUploadStatus(sessionId, {
          participant_id: participantId,
          server_url: url.toString(),
          status: 'uploaded',
          attempt_count: attemptCount,
          uploaded_at_utc: new Date().toISOString(),
          files: files.map((file) => file.filename),
          response_status: response.status,
          response_body: response.body.slice(0, 4000),
          last_error: null,
        });
        if (showNotice) new Notice(`Session آموزش ارسال شد: ${sessionId}`, 3500);
        return true;
      } catch (error) {
        await this.writeUploadStatus(sessionId, {
          participant_id: participantId,
          server_url: url.toString(),
          status: 'failed',
          attempt_count: attemptCount,
          last_attempt_utc: new Date().toISOString(),
          files: files.map((file) => file.filename),
          last_error: errorPayload(error),
        });
        if (showNotice) new Notice(`Upload ناموفق بود؛ فایل‌ها برای تلاش دوباره محلی ماندند.`, 5000);
        throw error;
      }
    })();

    try {
      return await this.uploadPromise;
    } finally {
      this.uploadPromise = null;
    }
  }

  async retryPendingUploads({ showNotice = true } = {}) {
    if (!this.researchEnabled || !this.settings.uploadEnabled) return { attempted: 0, uploaded: 0 };
    const adapter = this.app.vault.adapter;
    if (!(await adapter.exists(this.logRoot))) return { attempted: 0, uploaded: 0 };
    const listing = await adapter.list(this.logRoot);
    const statusFiles = (listing.files ?? []).filter((filePath) => path.basename(filePath).startsWith('upload-status-') && filePath.endsWith('.json'));
    let attempted = 0;
    let uploaded = 0;

    for (const statusPath of statusFiles) {
      try {
        const status = JSON.parse(await adapter.read(statusPath));
        if (!['pending', 'failed', 'uploading'].includes(status.status)) continue;
        if (!status.session_id) continue;
        attempted += 1;
        try {
          if (this.settings.compressForensicOnStop) {
            await this.compressForensicFile(status.session_id, { captureError: false });
          }
          await this.uploadSession(status.session_id, status.participant_id ?? this.settings.participantId, { showNotice: false });
          uploaded += 1;
        } catch (error) {
          console.error(`[PKM Telemetry Logger] Pending upload failed for ${status.session_id}`, error);
        }
      } catch (error) {
        console.error('[Markdown Learning Coach / Telemetry] Failed to read upload status', statusPath, error);
      }
    }

    if (showNotice) new Notice(`تلاش دوباره Upload آموزش: ${uploaded}/${attempted} uploaded.`, 3500);
    return { attempted, uploaded };
  }

  async startLogging(reason = 'manual_start') {
    if (!this.researchEnabled || this.isLogging || this.isStopping) return;
    await this.ensureFolder(this.logRoot);

    this.sessionId = `${this.settings.participantId}-${compactDate()}-${makeId('s').split('-').pop().slice(0, 8)}`;
    this.sessionStartedUtc = new Date().toISOString();
    this.sessionStartMonotonic = performance.now();
    this.qualityCaptureSealed = false;
    this.qualityDiagnostics = {lastWall:Date.now(),lastMono:performance.now(),clockSamples:1,clockDiscontinuities:0,completed:0,assisted:0};
    this.globalSequence = 0;
    this.streamSequences = { forensic: 0, research: 0, episodes: 0, checkpoints: 0, errors: 0 };
    this.queue = [];
    this.droppedRecords = 0;
    this.lastInteractionT = 0;
    this.idleStartT = null;
    this.currentInactiveStartT = this.windowFocused ? null : 0;
    this.currentInactiveReason = this.windowFocused ? null : 'window_blur';
    this.activeVisit = null;
    this.noteVisitCounts.clear();
    this.editBursts.clear();
    this.scrollEpisode = null;
    this.restructuringEpisode = null;
    this.metadataState.clear();
    this.dirtyFiles.clear();
    this.baselineFiles.clear();
    this.lastEditorChangeAt.clear();
    this.lastGraphCaptureAt = 0;
    this.lastPointerMoveWrittenT = -Infinity;
    this.resetCountsAndMetrics();
    this.isLogging = true;
    this.liveUploadState = this.settings.uploadEnabled
      ? this.createLiveUploadState(this.sessionId, this.settings.participantId)
      : null;

    await this.writeReadme();
    this.seedMetadataState();
    await this.writeSessionManifest('running', reason);
    const sourceQ = this.logForensic('logger', 'session_started', 'logger', { reason });
    this.logResearch('session_started', { reason }, {}, sourceQ ? [sourceQ, sourceQ] : null);
    await this.captureWorkspaceCheckpoint('session_start');
    await this.captureGraphCheckpoint('session_start');
    this.startTimers();

    const activeFile = this.app.workspace.getActiveFile();
    if (activeFile) {
      this.startVisit(activeFile, null, 'session_start');
      await this.captureFileCheckpoint(activeFile, 'session_start');
    }

  }

  resetCountsAndMetrics() {
    this.counts = { forensic: {}, research: {}, episodes: {}, checkpoints: {}, errors: {} };
    this.metrics = {
      active_ms: 0,
      idle_ms: 0,
      window_blur_ms: 0,
      inserted_chars: 0,
      deleted_chars: 0,
      edit_operations: 0,
      notes_opened: 0,
      unique_notes_opened: new Set(),
      links_added: 0,
      links_removed: 0,
      files_created: 0,
      files_deleted: 0,
      files_renamed_or_moved: 0,
    };
    this.graphStartStats = null;
    this.graphEndStats = null;
  }

  async stopLogging(reason = 'manual_stop') {
    if (!this.isLogging || this.isStopping) return;
    const stopStartedAt = performance.now();
    this.isStopping = true;
    this.stopTimers();
    const completedSessionId = this.sessionId;
    const completedParticipantId = this.settings.participantId;
    let completed = false;

    try {
      await this.flushAllAggregates('session_stop');
      this.closeVisit(this.elapsedMs(), 'session_stop');

      if (this.idleStartT !== null) this.endIdle('session_stop');
      if (this.currentInactiveStartT !== null) this.endInactive('session_stop');

      const activeFile = this.app.workspace.getActiveFile();
      // No repeated full-document snapshot on normal session end: initial baseline +
      // ordered editor patches are enough; server derives interval/final checkpoints.
      if (activeFile && !this.baselineFiles.has(activeFile.path)) await this.captureFileCheckpoint(activeFile, 'session_end_baseline');
      await this.captureGraphCheckpoint('session_end');

      const sourceQ = this.logForensic('logger', 'session_ended', 'logger', { reason });
      this.logResearch('session_ended', { reason }, {}, sourceQ ? [sourceQ, sourceQ] : null);
      // Establish a closed allocation boundary before the final durable flush.
      this.qualityCaptureSealed = true;
      await this.flush();
      // A flush already in progress may have left newly enqueued records behind.
      for (let retry = 0; retry < 64 && (this.queue.length || this.droppedRecords) && !this.storageSuspended; retry++) await this.flush();
      if (this.queue.length || this.droppedRecords || this.storageSuspended) throw new Error('Session cannot be marked complete while local records are pending');
      await this.writeSummary(reason);
      // Compression and all network I/O happen after stopLogging returns. This keeps
      // Obsidian shutdown independent from upload speed.
      await this.writeSessionManifest('completed', reason);
      completed = true;
    } catch (error) {
      this.qualityCaptureSealed = false;
      this.captureError('session_stop_failed', error, { reason });
      await this.flush();
    } finally {
      // Stop telemetry before any potentially slow network upload. Otherwise user
      // activity during upload could be appended after the final session manifest.
      this.isLogging = false;
      this.isStopping = false;
    }

    const localFinalizeMs = Math.max(0, performance.now() - stopStartedAt);
    const completedLiveUploadState = this.liveUploadState;
    this.liveUploadState = null;
    if (completed && this.settings.uploadEnabled) {
      try {
        await this.writeUploadStatus(completedSessionId, {
          participant_id: completedParticipantId,
          server_url: this.settings.uploadServerUrl,
          status: 'pending',
          last_attempt_utc: null,
          transport_version: 4,
          shutdown_local_finalize_ms: Math.round(localFinalizeMs * 10) / 10,
        });
        if (this.researchEnabled && this.settings.uploadOnSessionStop && !this.unloaded && reason !== 'plugin_unload' && reason !== 'app_quit' && reason !== 'research_disabled') {
          // During an ordinary tutorial stop, transfer in the background. During
          // actual plugin/app shutdown, do NOT start fresh network I/O: leave the
          // complete local session as pending and let the retry worker recover it
          // shortly after the next launch of this Vault.
          this.scheduleBackgroundSessionTransfer(completedSessionId, completedParticipantId, completedLiveUploadState);
        }
      } catch (error) {
        console.error('[Markdown Learning Coach / Telemetry] Failed to prepare session upload status.', error);
      }
    }
  }

  startTimers() {
    this.stopTimers();
    this.heartbeatTimer = window.setInterval(() => {
      this.rQualityClockSample?.();
      this.logForensic('session', 'heartbeat', 'logger', {
        queue: this.queue.length,
        visibility: document.visibilityState,
        focused: this.windowFocused,
      });
    }, Math.max(5, this.settings.heartbeatSeconds) * 1000);

    this.idleTimer = window.setInterval(() => this.checkIdleState(), 1000);

    this.activeCheckpointTimer = window.setInterval(() => {
      const file = this.app.workspace.getActiveFile();
      // Full periodic snapshots are derived from baseline and change log on the server.
    }, Math.max(30, this.settings.activeFileCheckpointSeconds) * 1000);

    this.graphCheckpointTimer = window.setInterval(() => {
      void this.captureGraphCheckpoint('periodic');
    }, Math.max(60, this.settings.graphCheckpointSeconds) * 1000);

    this.liveUploadTimer = window.setInterval(() => {
      const state = this.liveUploadState;
      if (state?.pending.length) this.queueLiveForensicChunk(state, 'interval');
    }, Math.max(5, Number(this.settings.uploadChunkIntervalSeconds) || 15) * 1000);
  }

  stopTimers() {
    for (const timer of [this.heartbeatTimer, this.idleTimer, this.activeCheckpointTimer, this.graphCheckpointTimer, this.liveUploadTimer]) {
      if (timer) window.clearInterval(timer);
    }
    this.heartbeatTimer = null;
    this.idleTimer = null;
    this.activeCheckpointTimer = null;
    this.graphCheckpointTimer = null;
    this.liveUploadTimer = null;

    for (const timer of this.checkpointTimers.values()) window.clearTimeout(timer);
    this.checkpointTimers.clear();
    window.clearTimeout(this.graphDebounceTimer);
    this.graphDebounceTimer = null;

    for (const burst of this.editBursts.values()) window.clearTimeout(burst.timer);
    if (this.scrollEpisode?.timer) window.clearTimeout(this.scrollEpisode.timer);
    if (this.restructuringEpisode?.timer) window.clearTimeout(this.restructuringEpisode.timer);
  }

  markInteraction(source) {
    if (!this.researchEnabled || !this.isLogging) return;
    const now = this.elapsedMs();
    this.lastInteractionT = now;
    if (this.idleStartT !== null) this.endIdle(source);
  }

  checkIdleState() {
    if (!this.researchEnabled || !this.isLogging || this.idleStartT !== null) return;
    const now = this.elapsedMs();
    if (now - this.lastInteractionT >= this.settings.idleThresholdSeconds * 1000) {
      const start = this.lastInteractionT + this.settings.idleThresholdSeconds * 1000;
      this.idleStartT = start;
      this.beginInactive(start, 'idle');
      const q = this.logForensic('session', 'idle_started', 'derived', { threshold_ms: this.settings.idleThresholdSeconds * 1000 });
      this.logResearch('idle_started', {}, {}, q ? [q, q] : null);
    }
  }

  endIdle(resumedBy) {
    if (this.idleStartT === null) return;
    const now = this.elapsedMs();
    const duration = Math.max(0, now - this.idleStartT);
    this.metrics.idle_ms += duration;
    const q = this.logForensic('session', 'idle_ended', 'derived', { duration_ms: duration, resumed_by: resumedBy });
    this.logEpisode('idle_episode', this.idleStartT, now, { resumed_by: resumedBy }, {}, q ? [q, q] : null);
    this.logResearch('idle_ended', { duration_ms: duration, resumed_by: resumedBy }, {}, q ? [q, q] : null);
    this.idleStartT = null;
    this.endInactive(resumedBy);
  }

  beginInactive(startT, reason) {
    if (this.currentInactiveStartT === null) {
      this.currentInactiveStartT = startT;
      this.currentInactiveReason = reason;
      if (this.activeVisit) this.activeVisit.inactiveReason = reason;
    }
  }

  endInactive(_reason) {
    if (this.currentInactiveStartT === null) return;
    const now = this.elapsedMs();
    const duration = Math.max(0, now - this.currentInactiveStartT);
    if (this.activeVisit) this.activeVisit.inactiveMs += duration;
    if (this.currentInactiveReason === 'window_blur') this.metrics.window_blur_ms += duration;
    this.currentInactiveStartT = null;
    this.currentInactiveReason = null;
  }

  registerCommands() {
    this.addCommand({
      id: 'flush-learning-telemetry-now',
      name: 'ثبت آموزش: نوشتن فوری لاگ‌ها روی دیسک',
      callback: async () => {
        await this.flushAllAggregates('manual_flush');
        await this.flush();
        new Notice('لاگ‌های آموزش روی دیسک نوشته شدند.', 2000);
      },
    });

    this.addCommand({
      id: 'capture-learning-telemetry-checkpoints',
      name: 'ثبت آموزش: گرفتن Checkpoint از Note و Graph',
      callback: async () => {
        const file = this.app.workspace.getActiveFile();
        if (file) await this.captureFileCheckpoint(file, 'manual_command');
        await this.captureGraphCheckpoint('manual_command');
        new Notice('Checkpointهای آموزش ثبت شدند.', 2000);
      },
    });

  }

  registerVaultEvents() {
    this.registerEvent(this.app.vault.on('create', (file) => {
      if (this.isOwnPath(file.path)) return;
      const context = this.fileContext(file);
      const event = file instanceof TFolder ? 'folder_created' : 'file_created';
      const q = this.logForensic('vault', event, 'obsidian_api', { path: file.path }, context);
      this.logResearch(event, { path: file.path }, context, q ? [q, q] : null);
      this.addStructuralAction(event, context, { path: file.path }, q);
      if (file instanceof TFile) {
        this.metrics.files_created += 1;
        this.dirtyFiles.add(file.path);
        this.scheduleFileCheckpoint(file, 'file_created', 1000);
      }
    }));

    this.registerEvent(this.app.vault.on('modify', (file) => {
      if (this.isOwnPath(file.path)) return;
      const context = this.fileContext(file);
      this.logForensic('vault', 'file_modified', 'obsidian_api', { size: file.stat?.size ?? null, mtime: file.stat?.mtime ?? null }, context);
      if (file instanceof TFile) {
        this.dirtyFiles.add(file.path);
        // Obsidian's own delayed write follows CodeMirror updates. Avoid repeatedly
        // snapshotting it; reconcile a modification with no recent editor event.
        if (Date.now() - (this.lastEditorChangeAt.get(file.path) || 0) > 5000) {
          this.baselineFiles.delete(file.path);
          this.scheduleFileCheckpoint(file, 'external_modify', 2800);
        }
      }
    }));

    this.registerEvent(this.app.vault.on('delete', (file) => {
      if (this.isOwnPath(file.path)) return;
      const context = this.fileContext(file);
      const event = file instanceof TFolder ? 'folder_deleted' : 'file_deleted';
      const q = this.logForensic('vault', event, 'obsidian_api', { path: file.path }, context);
      this.logResearch(event, { path: file.path }, context, q ? [q, q] : null);
      this.addStructuralAction(event, context, { path: file.path }, q);
      this.metrics.files_deleted += file instanceof TFile ? 1 : 0;
      this.dirtyFiles.delete(file.path);
      this.baselineFiles.delete(file.path);
      this.lastEditorChangeAt.delete(file.path);
    }));

    this.registerEvent(this.app.vault.on('rename', (file, oldPath) => {
      if (this.isOwnPath(oldPath) || this.isOwnPath(file.path)) return;
      const id = this.migrateFileId(oldPath, file.path);
      const context = { ...this.fileContext(file), f: id };
      const oldParent = oldPath.split('/').slice(0, -1).join('/');
      const newParent = file.path.split('/').slice(0, -1).join('/');
      const moved = oldParent !== newParent;
      const event = file instanceof TFolder ? 'folder_renamed_or_moved' : (moved ? 'file_moved' : 'file_renamed');
      const payload = { old_path: oldPath, new_path: file.path };
      const q = this.logForensic('vault', event, 'obsidian_api', payload, context);
      this.logResearch(event, payload, context, q ? [q, q] : null);
      this.addStructuralAction(event, context, payload, q);
      this.metrics.files_renamed_or_moved += file instanceof TFile ? 1 : 0;
      if (file instanceof TFile) {
        this.dirtyFiles.delete(oldPath);
        this.dirtyFiles.add(file.path);
        if (this.baselineFiles.delete(oldPath)) this.baselineFiles.add(file.path);
        if (this.lastEditorChangeAt.has(oldPath)) {
          this.lastEditorChangeAt.set(file.path, this.lastEditorChangeAt.get(oldPath));
          this.lastEditorChangeAt.delete(oldPath);
        }
      }
    }));
  }

  registerWorkspaceEvents() {
    this.registerEvent(this.app.workspace.on('file-open', (file) => {
      const context = this.fileContext(file);
      const q = this.logForensic('workspace', file ? 'file_opened' : 'file_closed', 'obsidian_api', {}, context);
      this.closeVisit(this.elapsedMs(), 'file_change');
      if (file) this.startVisit(file, q, 'file_opened');
      if (file) this.scheduleFileCheckpoint(file, 'file_opened', 1200);
    }));

    this.registerEvent(this.app.workspace.on('active-leaf-change', (leaf) => {
      const context = this.leafContext(leaf);
      this.logForensic('workspace', 'active_leaf_changed', 'obsidian_api', { vt: context.vt, vm: context.vm }, context);
    }));

    this.registerEvent(this.app.workspace.on('layout-change', () => {
      this.logForensic('workspace', 'layout_changed', 'obsidian_api', {});
    }));

    this.registerEvent(this.app.workspace.on('resize', () => {
      this.logForensic('workspace', 'workspace_resized', 'obsidian_api', { w: window.innerWidth, h: window.innerHeight });
    }));

    this.registerEvent(this.app.workspace.on('window-open', (_workspaceWindow, newWindow) => {
      this.logForensic('workspace', 'window_opened', 'obsidian_api', { w: newWindow.innerWidth, h: newWindow.innerHeight });
      this.registerGlobalDomEvents(newWindow);
    }));

    this.registerEvent(this.app.workspace.on('window-close', (_workspaceWindow, closedWindow) => {
      this.logForensic('workspace', 'window_closed', 'obsidian_api', { w: closedWindow.innerWidth, h: closedWindow.innerHeight });
    }));

    this.registerEvent(this.app.workspace.on('css-change', () => {
      this.logForensic('environment', 'css_changed', 'obsidian_api', { dark: this.app.isDarkMode?.() ?? document.body.classList.contains('theme-dark') });
    }));

    this.registerEvent(this.app.workspace.on('quick-preview', (file, data) => {
      if (this.isOwnPath(file.path)) return;
      this.dirtyFiles.add(file.path);
      this.logForensic('editor', 'quick_preview_changed', 'obsidian_api', { len: data.length }, this.fileContext(file));
    }));

    this.registerEvent(this.app.workspace.on('editor-change', (editor, info) => {
      const file = info?.file ?? this.app.workspace.getActiveFile();
      if (file) {
        this.dirtyFiles.add(file.path);
        this.lastEditorChangeAt.set(file.path, Date.now());
      }
      this.logForensic('editor', 'editor_change_applied', 'obsidian_api', {
        cursor: editor.getCursor?.() ?? null,
        selection_len: editor.getSelection?.()?.length ?? 0,
        lines: editor.lineCount?.() ?? null,
      }, this.fileContext(file));
    }));

    this.registerEvent(this.app.workspace.on('editor-paste', (event, editor, info) => {
      const file = info?.file ?? this.app.workspace.getActiveFile();
      this.markInteraction('editor_paste');
      const payload = {
        types: Array.from(event.clipboardData?.types ?? []),
        file_count: event.clipboardData?.files?.length ?? 0,
        cursor: editor.getCursor?.() ?? null,
      };
      if (this.settings.captureClipboardContent) {
        payload.text = event.clipboardData?.getData('text/plain') ?? null;
        payload.html = event.clipboardData?.getData('text/html') ?? null;
      }
      const q = this.logForensic('clipboard', 'editor_paste', 'obsidian_api', payload, this.fileContext(file));
      this.logResearch('paste', { chars: payload.text?.length ?? null, types: payload.types }, this.fileContext(file), q ? [q, q] : null);
    }));

    this.registerEvent(this.app.workspace.on('editor-drop', (event, editor, info) => {
      const file = info?.file ?? this.app.workspace.getActiveFile();
      this.markInteraction('editor_drop');
      const transferredFiles = Array.from(event.dataTransfer?.files ?? []).map((item) => ({ name: item.name, size: item.size, type: item.type }));
      const payload = { types: Array.from(event.dataTransfer?.types ?? []), files: transferredFiles, x: event.clientX, y: event.clientY, cursor: editor.getCursor?.() ?? null };
      if (this.settings.captureClipboardContent) payload.text = event.dataTransfer?.getData('text/plain') ?? null;
      const q = this.logForensic('clipboard', 'editor_drop', 'obsidian_api', payload, this.fileContext(file));
      this.logResearch('drop', { file_count: transferredFiles.length, chars: payload.text?.length ?? null }, this.fileContext(file), q ? [q, q] : null);
    }));

    this.registerEvent(this.app.workspace.on('file-menu', (_menu, file, source, leaf) => {
      this.logForensic('ui', 'file_context_menu_opened', 'obsidian_api', { source }, { ...this.fileContext(file), l: this.getLeafId(leaf) });
    }));

    this.registerEvent(this.app.workspace.on('editor-menu', (_menu, editor, info) => {
      const file = info?.file ?? this.app.workspace.getActiveFile();
      this.logForensic('ui', 'editor_context_menu_opened', 'obsidian_api', { cursor: editor.getCursor?.() ?? null, selection_len: editor.getSelection?.()?.length ?? 0 }, this.fileContext(file));
    }));

    this.registerEvent(this.app.workspace.on('quit', (tasks) => {
      tasks.addPromise(this.stopLogging('app_quit'));
    }));
  }

  seedMetadataState() {
    for (const file of this.app.vault.getMarkdownFiles()) {
      this.metadataState.set(file.path, normalizeMetadata(this.app.metadataCache.getFileCache(file)));
    }
  }

  registerMetadataEvents() {
    this.registerEvent(this.app.metadataCache.on('changed', (file, data, cache) => {
      if (this.isOwnPath(file.path)) return;
      const current = normalizeMetadata(cache);
      const previous = this.metadataState.get(file.path);
      this.metadataState.set(file.path, current);
      const context = this.fileContext(file);

      const rawPayload = { len: data.length };
      if (this.settings.captureRawMetadata) rawPayload.cache = cloneMetadata(cache);
      const rawQ = this.logForensic('metadata', 'metadata_changed', 'obsidian_api', rawPayload, context);

      if (previous) {
        this.emitMetadataDiff(file, previous, current, rawQ);
      }
      this.scheduleGraphCheckpoint('metadata_changed');
    }));

    this.registerEvent(this.app.metadataCache.on('deleted', (file, previousCache) => {
      this.metadataState.delete(file.path);
      const payload = this.settings.captureRawMetadata ? { cache: cloneMetadata(previousCache) } : {};
      this.logForensic('metadata', 'metadata_deleted', 'obsidian_api', payload, this.fileContext(file));
      this.scheduleGraphCheckpoint('metadata_deleted');
    }));

    this.registerEvent(this.app.metadataCache.on('resolve', (file) => {
      this.logForensic('metadata', 'links_resolved', 'obsidian_api', {
        resolved: this.app.metadataCache.resolvedLinks[file.path] ?? {},
        unresolved: this.app.metadataCache.unresolvedLinks[file.path] ?? {},
      }, this.fileContext(file));
    }));
  }

  emitMetadataDiff(file, previous, current, sourceQ) {
    const context = this.fileContext(file);
    const linkDiff = multisetDiff(previous.links, current.links);
    const embedDiff = multisetDiff(previous.embeds, current.embeds);
    const tagDiff = multisetDiff(previous.tags, current.tags);
    const headingDiff = multisetDiff(previous.headings, current.headings);

    for (const item of linkDiff.added) {
      const targetFile = this.app.metadataCache.getFirstLinkpathDest(item.value, file.path);
      const payload = { link_text: item.value, count: item.count, target_file_id: targetFile ? this.getFileId(targetFile) : null, target_path: targetFile?.path ?? null, resolved: Boolean(targetFile) };
      this.logResearch('link_added', payload, context, sourceQ ? [sourceQ, sourceQ] : null);
      this.metrics.links_added += item.count;
      this.addStructuralAction('link_added', context, payload, sourceQ);
      if (this.activeVisit?.f === context.f) { this.activeVisit.linkChanges += item.count; this.activeVisit.lastQ = sourceQ ?? this.activeVisit.lastQ; }
    }

    for (const item of linkDiff.removed) {
      const payload = { link_text: item.value, count: item.count };
      this.logResearch('link_removed', payload, context, sourceQ ? [sourceQ, sourceQ] : null);
      this.metrics.links_removed += item.count;
      this.addStructuralAction('link_removed', context, payload, sourceQ);
      if (this.activeVisit?.f === context.f) { this.activeVisit.linkChanges += item.count; this.activeVisit.lastQ = sourceQ ?? this.activeVisit.lastQ; }
    }

    for (const item of embedDiff.added) this.logResearch('embed_added', { target: item.value, count: item.count }, context, sourceQ ? [sourceQ, sourceQ] : null);
    for (const item of embedDiff.removed) this.logResearch('embed_removed', { target: item.value, count: item.count }, context, sourceQ ? [sourceQ, sourceQ] : null);
    for (const item of tagDiff.added) this.logResearch('tag_added', { tag: item.value, count: item.count }, context, sourceQ ? [sourceQ, sourceQ] : null);
    for (const item of tagDiff.removed) this.logResearch('tag_removed', { tag: item.value, count: item.count }, context, sourceQ ? [sourceQ, sourceQ] : null);
    for (const item of headingDiff.added) this.logResearch('heading_added', { heading: item.value, count: item.count }, context, sourceQ ? [sourceQ, sourceQ] : null);
    for (const item of headingDiff.removed) this.logResearch('heading_removed', { heading: item.value, count: item.count }, context, sourceQ ? [sourceQ, sourceQ] : null);

    if (safeStringify(previous.frontmatter) !== safeStringify(current.frontmatter)) {
      this.logResearch('frontmatter_changed', {}, context, sourceQ ? [sourceQ, sourceQ] : null);
    }
  }

  registerCodeMirrorTelemetry() {
    const extension = EditorView.updateListener.of((update) => {
      if (!this.researchEnabled || !this.isLogging) return;
      try {
      if (!(update.docChanged || update.selectionSet || update.viewportChanged || update.focusChanged || update.geometryChanged)) return;
      let info = null;
      try { info = update.state.field(editorInfoField, false); } catch (_error) { /* best effort */ }
      const file = info?.file ?? this.app.workspace.getActiveFile();
      if (file && this.isOwnPath(file.path)) return;
      const context = this.fileContext(file);
      const now = Date.now();
      if (!update.docChanged) {
        // UI-only changes need not allocate per-transaction change arrays.
        // Keep the original collection switches intact; coalesce high-rate updates.
        if (now - (this.lastUiEditorEventAt || 0) < 200 && !update.focusChanged) return;
        this.lastUiEditorEventAt = now;
        this.markInteraction('codemirror_ui');
        this.logForensic('editor', 'editor_ui_update', 'codemirror', {
          ss: update.selectionSet, vc: update.viewportChanged,
          fc: update.focusChanged, gc: update.geometryChanged,
          sel: update.selectionSet ? update.state.selection.ranges.map(r => ({a:r.anchor,h:r.head,f:r.from,t:r.to,empty:r.empty})) : null,
          vp: update.viewportChanged ? { f:update.view.viewport.from,t:update.view.viewport.to,
            st:update.view.scrollDOM.scrollTop,sl:update.view.scrollDOM.scrollLeft } : null,
          focus: update.view.hasFocus,
        }, context);
        return;
      }
      // Never let a huge pre-existing document block the editing UI to construct
      // a baseline which cannot fit within the protected memory budget.
      if (file && !this.baselineFiles.has(file.path) && update.startState.doc.length * 2 > this.settings.maxBufferedBytes * .75) {
        this.rSuspend('oversized_editor_baseline',new Error('Initial editor document exceeds safe baseline budget'));
        return;
      }
      // A baseline must precede patches. Capture the actual *pre-update* document,
      // not an asynchronous vault.read which can race subsequent edits.
      if (file && !this.baselineFiles.has(file.path)) {
        this.baselineFiles.add(file.path);
        this.logCheckpoint('file_checkpoint', {
          reason: 'editor_baseline', content: this.settings.captureFullContentInCheckpoints ? update.startState.doc.toString() : undefined,
          chars: update.startState.doc.length, reconstruction_baseline: true,
        }, context);
      }
      const transactions = update.transactions.map((transaction, index) => {
        const changes = [];
        transaction.changes.iterChanges((fromBefore,toBefore,fromAfter,toAfter,inserted) => {
          if ((toBefore-fromBefore+inserted.length)*2 > this.settings.maxBufferedBytes * .75) {
            throw new Error('Oversized edit exceeds safe local recording budget');
          }
          changes.push({fb:fromBefore,tb:toBefore,fa:fromAfter,ta:toAfter,
            // Each transaction has its own startState; update.startState is wrong
            // for a batch of multiple successive transactions.
            del:transaction.startState.doc.sliceString(fromBefore,toBefore),ins:inserted.toString()});
        });
        return {i:index,ue:transaction.annotation(Transaction.userEvent) ?? null,ch:changes,
          sel: transaction.newSelection ? transaction.newSelection.ranges.map(r=>({a:r.anchor,h:r.head,f:r.from,t:r.to})) : null};
      });
      const payload = {dc:true, lb:update.startState.doc.length, la:update.state.doc.length, tr:transactions};
      if (this.settings.captureDocumentEveryTransaction) payload.doc = update.state.doc.toString();
      this.markInteraction('codemirror_update');
      const q = this.logForensic('editor','editor_update','codemirror',payload,context);
      if (file) {
        this.lastEditorChangeAt.set(file.path, now);
        this.dirtyFiles.add(file.path);
        this.addToEditBurst(context, transactions, q);
      }
      } catch (error) { this.rSuspend('editor_capture_failed',error); }
    });
    this.registerEditorExtension(extension);
  }

  addToEditBurst(context, transactions, sourceQ) {
    if (context.f == null) return;
    const now = this.elapsedMs();
    let burst = this.editBursts.get(context.f);
    if (!burst) {
      burst = {
        f: context.f,
        path: context.path,
        start: now,
        end: now,
        firstQ: sourceQ,
        lastQ: sourceQ,
        inserted: 0,
        deleted: 0,
        operations: 0,
        transactionCount: 0,
        userEvents: new Set(),
        timer: null,
      };
      this.editBursts.set(context.f, burst);
    }

    burst.end = now;
    burst.lastQ = sourceQ ?? burst.lastQ;
    burst.transactionCount += transactions.length;
    for (const transaction of transactions) {
      if (transaction.ue) burst.userEvents.add(transaction.ue);
      for (const change of transaction.ch) {
        burst.inserted += change.ins.length;
        burst.deleted += change.del.length;
        burst.operations += 1;
      }
    }

    window.clearTimeout(burst.timer);
    burst.timer = window.setTimeout(() => void this.flushEditBurst(context.f), Math.max(150, this.settings.editBurstGapMs));
  }

  async flushEditBurst(fileId) {
    const burst = this.editBursts.get(fileId);
    if (!burst) return;
    window.clearTimeout(burst.timer);
    this.editBursts.delete(fileId);
    const duration = Math.max(0, burst.end - burst.start);
    const payload = {
      inserted_chars: burst.inserted,
      deleted_chars: burst.deleted,
      operations: burst.operations,
      transaction_count: burst.transactionCount,
      user_events: Array.from(burst.userEvents),
      net_chars: burst.inserted - burst.deleted,
    };
    this.logEpisode('edit_burst', burst.start, burst.end, payload, { f: burst.f, path: burst.path }, burst.firstQ ? [burst.firstQ, burst.lastQ] : null);
    this.logResearch('edit_burst_completed', { ...payload, duration_ms: duration }, { f: burst.f, path: burst.path }, burst.firstQ ? [burst.firstQ, burst.lastQ] : null);
    this.metrics.inserted_chars += burst.inserted;
    this.metrics.deleted_chars += burst.deleted;
    this.metrics.edit_operations += burst.operations;
    if (this.activeVisit?.f === burst.f) {
      this.activeVisit.lastQ = burst.lastQ ?? this.activeVisit.lastQ;
      this.activeVisit.editingMs += duration;
      this.activeVisit.inserted += burst.inserted;
      this.activeVisit.deleted += burst.deleted;
      this.activeVisit.editBursts += 1;
    }
  }

  registerGlobalDomEvents(targetWindow) {
    const doc = targetWindow.document;

    this.registerDomEvent(targetWindow, 'focus', () => {
      this.windowFocused = true;
      this.markInteraction('window_focus');
      this.endInactive('window_focus');
      const q = this.logForensic('session', 'window_focus', 'dom', {});
      this.logResearch('window_focus', {}, {}, q ? [q, q] : null);
    });

    this.registerDomEvent(targetWindow, 'blur', () => {
      this.windowFocused = false;
      const now = this.elapsedMs();
      this.beginInactive(now, 'window_blur');
      const q = this.logForensic('session', 'window_blur', 'dom', {});
      this.logResearch('window_blur', {}, {}, q ? [q, q] : null);
    });

    this.registerDomEvent(doc, 'visibilitychange', () => {
      const event = doc.visibilityState === 'visible' ? 'document_visible' : 'document_hidden';
      this.logForensic('session', event, 'dom', { state: doc.visibilityState });
    });

    this.registerDomEvent(targetWindow, 'error', (event) => {
      this.captureError('window_error', event.error ?? event.message, { filename: event.filename, line: event.lineno, col: event.colno });
    });

    this.registerDomEvent(targetWindow, 'unhandledrejection', (event) => {
      this.captureError('unhandled_promise_rejection', event.reason);
    });

    if (this.settings.captureKeyboard) {
      for (const type of ['keydown', 'keyup']) {
        this.registerDomEvent(doc, type, (event) => {
          this.markInteraction(type);
          const context = this.fileContext(this.app.workspace.getActiveFile());
          const q = this.logForensic('keyboard', type, 'dom', {
            key: event.key,
            code: event.code,
            loc: event.location,
            rep: event.repeat,
            comp: event.isComposing,
            ctrl: event.ctrlKey,
            shift: event.shiftKey,
            alt: event.altKey,
            meta: event.metaKey,
            target: targetDescriptor(event.target),
          }, context);
          if (type === 'keydown' && (event.ctrlKey || event.metaKey || event.altKey)) {
            this.logResearch('shortcut_used', { key: event.key, code: event.code, ctrl: event.ctrlKey, shift: event.shiftKey, alt: event.altKey, meta: event.metaKey }, context, q ? [q, q] : null);
          }
        }, true);
      }

      for (const type of ['compositionstart', 'compositionupdate', 'compositionend']) {
        this.registerDomEvent(doc, type, (event) => {
          this.markInteraction(type);
          this.logForensic('keyboard', type, 'dom', { data: event.data, target: targetDescriptor(event.target) }, this.fileContext(this.app.workspace.getActiveFile()));
        }, true);
      }
    }

    if (this.settings.capturePointer) {
      for (const type of ['pointerdown', 'pointerup', 'click', 'dblclick', 'contextmenu']) {
        this.registerDomEvent(doc, type, (event) => {
          this.markInteraction(type);
          const target = targetDescriptor(event.target);
          const context = this.fileContext(this.app.workspace.getActiveFile());
          const q = this.logForensic('pointer', type, 'dom', {
            x: event.clientX,
            y: event.clientY,
            sx: event.screenX,
            sy: event.screenY,
            b: event.button,
            bs: event.buttons,
            pt: event.pointerType ?? null,
            p: event.pressure ?? null,
            ctrl: event.ctrlKey,
            shift: event.shiftKey,
            alt: event.altKey,
            meta: event.metaKey,
            target,
          }, context);
          if (type === 'click' && target.semantic) {
            this.logResearch('ui_click', { target: target.semantic, text: target.text }, context, q ? [q, q] : null);
          }
        }, true);
      }

      if (this.settings.capturePointerMove) {
        this.registerDomEvent(doc, 'pointermove', (event) => {
          if (!this.researchEnabled || !this.isLogging) return;
          const now = this.elapsedMs();
          if (this.settings.pointerMoveSampleMs > 0 && now - this.lastPointerMoveWrittenT < this.settings.pointerMoveSampleMs) return;
          this.lastPointerMoveWrittenT = now;
          this.logForensic('pointer', 'pointermove', 'dom', {
            x: event.clientX,
            y: event.clientY,
            sx: event.screenX,
            sy: event.screenY,
            bs: event.buttons,
            pt: event.pointerType ?? null,
            p: event.pressure ?? null,
            target: targetDescriptor(event.target),
          }, this.fileContext(this.app.workspace.getActiveFile()));
        }, { capture: true, passive: true });
      }

      this.registerDomEvent(doc, 'wheel', (event) => {
        this.markInteraction('wheel');
        const context = this.fileContext(this.app.workspace.getActiveFile());
        const q = this.logForensic('pointer', 'wheel', 'dom', {
          dx: event.deltaX,
          dy: event.deltaY,
          dz: event.deltaZ,
          mode: event.deltaMode,
          x: event.clientX,
          y: event.clientY,
          target: targetDescriptor(event.target),
        }, context);
        this.addToScrollEpisode(context, event, q);
      }, { capture: true, passive: true });
    }

    for (const type of ['copy', 'cut', 'paste']) {
      this.registerDomEvent(doc, type, (event) => {
        this.markInteraction(type);
        const context = this.fileContext(this.app.workspace.getActiveFile());
        const payload = {
          types: Array.from(event.clipboardData?.types ?? []),
          target: targetDescriptor(event.target),
        };
        if (this.settings.captureClipboardContent) {
          payload.text = event.clipboardData?.getData('text/plain') ?? (type !== 'paste' ? this.app.workspace.activeEditor?.editor?.getSelection?.() ?? null : null);
          payload.html = event.clipboardData?.getData('text/html') ?? null;
        }
        const q = this.logForensic('clipboard', `dom_${type}`, 'dom', payload, context);
        this.logResearch(type, { chars: payload.text?.length ?? null, types: payload.types }, context, q ? [q, q] : null);
      }, true);
    }

    this.registerDomEvent(doc, 'input', (event) => {
      const target = targetDescriptor(event.target);
      const value = typeof event.target?.value === 'string' ? event.target.value : null;
      const context = this.fileContext(this.app.workspace.getActiveFile());
      const q = this.logForensic('ui', 'dom_input', 'dom', { target, value }, context);
      if (target.semantic === 'search_input') {
        this.logResearch('search_query_changed', { query: value }, context, q ? [q, q] : null);
      } else if (target.semantic === 'prompt_input') {
        this.logResearch('prompt_query_changed', { query: value }, context, q ? [q, q] : null);
      }
    }, true);
  }

  addToScrollEpisode(context, event, sourceQ) {
    const now = this.elapsedMs();
    if (!this.scrollEpisode || this.scrollEpisode.f !== context.f) {
      this.flushScrollEpisode();
      this.scrollEpisode = {
        f: context.f,
        path: context.path,
        start: now,
        end: now,
        firstQ: sourceQ,
        lastQ: sourceQ,
        dx: 0,
        dy: 0,
        count: 0,
        timer: null,
      };
    }
    this.scrollEpisode.end = now;
    this.scrollEpisode.lastQ = sourceQ ?? this.scrollEpisode.lastQ;
    this.scrollEpisode.dx += event.deltaX;
    this.scrollEpisode.dy += event.deltaY;
    this.scrollEpisode.count += 1;
    window.clearTimeout(this.scrollEpisode.timer);
    this.scrollEpisode.timer = window.setTimeout(() => this.flushScrollEpisode(), Math.max(100, this.settings.scrollEpisodeGapMs));
  }

  flushScrollEpisode() {
    const episode = this.scrollEpisode;
    if (!episode) return;
    window.clearTimeout(episode.timer);
    this.scrollEpisode = null;
    this.logEpisode('scroll_episode', episode.start, episode.end, { delta_x: episode.dx, delta_y: episode.dy, wheel_events: episode.count }, { f: episode.f, path: episode.path }, episode.firstQ ? [episode.firstQ, episode.lastQ] : null);
  }

  startVisit(file, sourceQ, reason) {
    const context = this.fileContext(file);
    if (context.f == null) return;
    const now = this.elapsedMs();
    const count = (this.noteVisitCounts.get(context.f) ?? 0) + 1;
    this.noteVisitCounts.set(context.f, count);
    this.metrics.notes_opened += 1;
    this.metrics.unique_notes_opened.add(context.f);
    this.activeVisit = {
      f: context.f,
      path: context.path,
      start: now,
      firstQ: sourceQ,
      lastQ: sourceQ,
      visitIndex: count,
      inactiveMs: 0,
      editingMs: 0,
      inserted: 0,
      deleted: 0,
      editBursts: 0,
      linkChanges: 0,
    };
    this.logResearch('note_opened', { visit_index: count, revisit: count > 1, reason }, context, sourceQ ? [sourceQ, sourceQ] : null);
  }

  closeVisit(endT, reason) {
    const visit = this.activeVisit;
    if (!visit) return;
    if (this.currentInactiveStartT !== null) {
      visit.inactiveMs += Math.max(0, endT - this.currentInactiveStartT);
      this.currentInactiveStartT = endT;
    }
    const gross = Math.max(0, endT - visit.start);
    const active = Math.max(0, gross - visit.inactiveMs);
    const reading = Math.max(0, active - visit.editingMs);
    this.metrics.active_ms += active;
    this.logEpisode('note_visit', visit.start, endT, {
      visit_index: visit.visitIndex,
      gross_ms: gross,
      active_ms: active,
      inactive_ms: visit.inactiveMs,
      editing_ms: visit.editingMs,
      reading_or_navigation_ms: reading,
      inserted_chars: visit.inserted,
      deleted_chars: visit.deleted,
      edit_bursts: visit.editBursts,
      link_changes: visit.linkChanges,
      end_reason: reason,
    }, { f: visit.f, path: visit.path }, visit.firstQ ? [visit.firstQ, visit.lastQ ?? visit.firstQ] : null);
    this.activeVisit = null;
  }

  addStructuralAction(type, context, payload, sourceQ) {
    const now = this.elapsedMs();
    if (!this.restructuringEpisode) {
      this.restructuringEpisode = {
        start: now,
        end: now,
        firstQ: sourceQ,
        lastQ: sourceQ,
        files: new Set(),
        counts: {},
        actions: [],
        timer: null,
      };
    }
    const episode = this.restructuringEpisode;
    episode.end = now;
    episode.lastQ = sourceQ ?? episode.lastQ;
    if (context.f != null) episode.files.add(context.f);
    episode.counts[type] = (episode.counts[type] ?? 0) + (payload.count ?? 1);
    episode.actions.push({ type, f: context.f ?? null, target_file_id: payload.target_file_id ?? null });
    window.clearTimeout(episode.timer);
    episode.timer = window.setTimeout(() => this.flushRestructuringEpisode(), Math.max(1000, this.settings.restructuringGapMs));
  }

  flushRestructuringEpisode() {
    const episode = this.restructuringEpisode;
    if (!episode) return;
    window.clearTimeout(episode.timer);
    this.restructuringEpisode = null;
    this.logEpisode('restructuring_episode', episode.start, episode.end, {
      files: Array.from(episode.files),
      counts: episode.counts,
      action_count: episode.actions.length,
      actions: episode.actions,
    }, {}, episode.firstQ ? [episode.firstQ, episode.lastQ] : null);
  }

  async flushAllAggregates(_reason) {
    const ids = Array.from(this.editBursts.keys());
    for (const id of ids) await this.flushEditBurst(id);
    this.flushScrollEpisode();
    this.flushRestructuringEpisode();
  }

  scheduleFileCheckpoint(file, reason, delay = 2500) {
    if (!this.researchEnabled || !this.isLogging || !file || this.isOwnPath(file.path)) return;
    if (this.baselineFiles.has(file.path) && reason !== 'manual_command') return;
    const previous = this.checkpointTimers.get(file.path);
    if (previous) window.clearTimeout(previous);
    const timer = window.setTimeout(() => {
      this.checkpointTimers.delete(file.path);
      void this.captureFileCheckpoint(file, reason);
    }, delay);
    this.checkpointTimers.set(file.path, timer);
  }

  async captureFileCheckpoint(file, reason) {
    if (!this.researchEnabled || !this.isLogging || !(file instanceof TFile) || this.isOwnPath(file.path)) return;
    if (this.baselineFiles.has(file.path) && reason !== 'manual_command') return;
    try {
      const content = file.extension === 'md' || file.extension === 'txt' ? await this.app.vault.read(file) : null;
      const payload = {
        reason,
        // Expensive hash/word/line statistics are derived by server replay.
        hash: null,
        chars: content?.length ?? null,
        lines: null,
        words_approx: null,
      };
      if (this.settings.captureFullContentInCheckpoints) payload.content = content;
      if (this.settings.captureRawMetadata && file.extension === 'md') payload.metadata = cloneMetadata(this.app.metadataCache.getFileCache(file));
      // An editor transaction may have captured a synchronous pre-edit baseline
      // while vault.read was awaiting disk: never append an out-of-order snapshot.
      if (this.baselineFiles.has(file.path) && reason !== 'manual_command') return;
      payload.reconstruction_baseline = true;
      this.logCheckpoint('file_checkpoint', payload, this.fileContext(file));
      this.baselineFiles.add(file.path);
      this.dirtyFiles.delete(file.path);
    } catch (error) {
      this.captureError('file_checkpoint_failed', error, { file_path: file.path, reason });
    }
  }

  scheduleGraphCheckpoint(reason) {
    window.clearTimeout(this.graphDebounceTimer);
    const wait = Math.max(2500, 60000 - (Date.now() - (this.lastGraphCaptureAt || 0)));
    this.graphDebounceTimer = window.setTimeout(() => {
      this.graphDebounceTimer = null;
      void this.captureGraphCheckpoint(reason);
    }, wait);
  }

  async captureGraphCheckpoint(reason) {
    if (!this.researchEnabled || !this.isLogging) return;
    if (!['session_start','session_end','manual_command'].includes(reason) && Date.now() - (this.lastGraphCaptureAt || 0) < 60000) return;
    this.lastGraphCaptureAt = Date.now();
    try {
      const files = this.app.vault.getMarkdownFiles();
      const nodes = files.map((file) => ({ f: this.getFileId(file), path: file.path, size: file.stat.size, mtime: file.stat.mtime }));
      const resolved = [];
      const unresolved = [];

      for (const [sourcePath, targets] of Object.entries(this.app.metadataCache.resolvedLinks ?? {})) {
        for (const [targetPath, count] of Object.entries(targets ?? {})) {
          resolved.push({ s: this.getFileId(sourcePath), t: this.getFileId(targetPath), n: count });
        }
      }
      for (const [sourcePath, targets] of Object.entries(this.app.metadataCache.unresolvedLinks ?? {})) {
        for (const [targetText, count] of Object.entries(targets ?? {})) {
          unresolved.push({ s: this.getFileId(sourcePath), target: targetText, n: count });
        }
      }

      const degree = new Map(nodes.map((node) => [node.f, 0]));
      for (const edge of resolved) {
        degree.set(edge.s, (degree.get(edge.s) ?? 0) + edge.n);
        degree.set(edge.t, (degree.get(edge.t) ?? 0) + edge.n);
      }
      const orphans = Array.from(degree.entries()).filter(([, d]) => d === 0).map(([f]) => f);
      const stats = {
        nodes: nodes.length,
        resolved_pairs: resolved.length,
        resolved_occurrences: resolved.reduce((sum, edge) => sum + Number(edge.n), 0),
        unresolved_pairs: unresolved.length,
        unresolved_occurrences: unresolved.reduce((sum, edge) => sum + Number(edge.n), 0),
        orphans: orphans.length,
      };
      if (reason === 'session_start') this.graphStartStats = stats;
      if (reason === 'session_end') this.graphEndStats = stats;
      this.logCheckpoint('graph_checkpoint', { reason, stats, nodes, resolved_edges: resolved, unresolved_edges: unresolved, orphan_file_ids: orphans });
    } catch (error) {
      this.captureError('graph_checkpoint_failed', error, { reason });
    }
  }

  async captureWorkspaceCheckpoint(reason) {
    if (!this.researchEnabled || !this.isLogging) return;
    try {
      const leaves = [];
      this.app.workspace.iterateAllLeaves((leaf) => leaves.push(this.leafContext(leaf)));
      this.logCheckpoint('workspace_checkpoint', { reason, layout: this.app.workspace.getLayout(), leaves });
    } catch (error) {
      this.captureError('workspace_checkpoint_failed', error, { reason });
    }
  }

  captureError(eventName, error, extra = {}) {
    if (this.qualityCaptureSealed) return null;
    if (!this.researchEnabled || !this.isLogging) return;
    const seq = this.nextSequence('errors');
    const record = { v: 2, q: seq.q, sq: seq.sq, t: this.elapsedMs(), e: eventName, c: 'error', s: 'logger', x: { error: errorPayload(error), ...extra } };
    this.count('errors', eventName);
    this.enqueue('errors', record);
  }

  isOwnPath(filePath) {
    if (!filePath) return false;
    const normalized = normalizePath(filePath);
    return normalized === this.logRoot || normalized.startsWith(`${this.logRoot}/`);
  }

  environmentSnapshot() {
    const appAny = this.app;
    let enabledCommunityPlugins = null;
    let enabledCorePlugins = null;
    try {
      enabledCommunityPlugins = Array.from(appAny.plugins?.enabledPlugins ?? []);
      enabledCorePlugins = Object.entries(appAny.internalPlugins?.plugins ?? {})
        .filter(([, plugin]) => plugin?._loaded || plugin?.enabled)
        .map(([id]) => id);
    } catch (_error) {
      // Internal API fields are best effort.
    }
    return {
      obsidian_api_version: apiVersion,
      obsidian_app_from_user_agent: (navigator.userAgent.match(/obsidian\/([^\s]+)/i) ?? [])[1] ?? null,
      plugin_version: this.manifest.version,
      platform: {
        desktop: Platform.isDesktop,
        mobile: Platform.isMobile,
        windows: Platform.isWin,
        macos: Platform.isMacOS,
        linux: Platform.isLinux,
        ios: Platform.isIosApp,
        android: Platform.isAndroidApp,
      },
      navigator_platform: navigator.platform ?? null,
      user_agent: navigator.userAgent ?? null,
      language: navigator.language ?? null,
      languages: navigator.languages ?? [],
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? null,
      screen: globalThis.screen ? {
        width: screen.width,
        height: screen.height,
        available_width: screen.availWidth,
        available_height: screen.availHeight,
        device_pixel_ratio: globalThis.devicePixelRatio,
      } : null,
      window: { inner_width: window.innerWidth, inner_height: window.innerHeight, outer_width: window.outerWidth, outer_height: window.outerHeight },
      vault_name: this.app.vault.getName(),
      config_dir: this.app.vault.configDir,
      dark_mode: this.app.isDarkMode?.() ?? document.body.classList.contains('theme-dark'),
      enabled_community_plugins_experimental: enabledCommunityPlugins,
      enabled_core_plugins_experimental: enabledCorePlugins,
    };
  }

  fileDictionary() {
    return Object.fromEntries(Object.entries(this.settings.fileIds).map(([filePath, id]) => [String(id), filePath]));
  }

  async writeSessionManifest(status, reason) {
    const data = {
      schema_version: SCHEMA_VERSION,
      status,
      participant_id: this.settings.participantId,
      session_id: this.sessionId,
      started_at_utc: this.sessionStartedUtc,
      ended_at_utc: status === 'completed' ? new Date().toISOString() : null,
      duration_ms: status === 'completed' ? this.elapsedMs() : null,
      reason,
      app_instance_id: this.appInstanceId,
      device_id: this.settings.deviceId,
      vault_id: this.settings.vaultId,
      environment: this.environmentSnapshot(),
      settings: {
        ...this.settings,
        fileIds: undefined,
        uploadToken: undefined,
        uploadClientId: undefined,
        uploadRegisteredAtUtc: undefined,
        uploadRegistrationUrl: undefined,
        uploadTokenConfigured: Boolean(this.settings.uploadToken),
      },
      streams: {
        forensic: status === 'completed' && this.settings.compressForensicOnStop && !this.settings.keepPlainForensicAfterCompression
          ? `${this.streamPath('forensic')}.gz`
          : this.streamPath('forensic'),
        forensic_compressed_copy: status === 'completed' && this.settings.compressForensicOnStop
          ? `${this.streamPath('forensic')}.gz`
          : null,
        research: this.streamPath('research'),
        episodes: this.streamPath('episodes'),
        checkpoints: this.streamPath('checkpoints'),
        errors: this.streamPath('errors'),
      },
      file_dictionary: this.fileDictionary(),
      event_counts: this.counts,
    };
    await this.app.vault.adapter.write(this.sessionPath(), safeStringify(data, true));
  }

  async writeSummary(reason) {
    const duration = this.elapsedMs();
    const summary = {
      schema_version: SCHEMA_VERSION,
      participant_id: this.settings.participantId,
      session_id: this.sessionId,
      start_utc: this.sessionStartedUtc,
      end_utc: new Date().toISOString(),
      duration_ms: duration,
      reason,
      event_counts: this.counts,
      metrics: {
        ...this.metrics,
        unique_notes_opened: this.metrics.unique_notes_opened.size,
        active_ratio: duration > 0 ? this.metrics.active_ms / duration : null,
      },
      graph_start: this.graphStartStats,
      graph_end: this.graphEndStats,
      graph_change: this.graphStartStats && this.graphEndStats ? {
        nodes: this.graphEndStats.nodes - this.graphStartStats.nodes,
        resolved_pairs: this.graphEndStats.resolved_pairs - this.graphStartStats.resolved_pairs,
        resolved_occurrences: this.graphEndStats.resolved_occurrences - this.graphStartStats.resolved_occurrences,
        unresolved_pairs: this.graphEndStats.unresolved_pairs - this.graphStartStats.unresolved_pairs,
        orphans: this.graphEndStats.orphans - this.graphStartStats.orphans,
      } : null,
      file_dictionary: this.fileDictionary(),
    };
    await this.app.vault.adapter.write(this.summaryPath(), safeStringify(summary, true));
  }

  async compressForensicFile(sessionId = this.sessionId, { captureError = true } = {}) {
    try {
      const adapter = this.app.vault.adapter;
      if (!(adapter instanceof FileSystemAdapter)) {
        if (captureError && this.isLogging && sessionId === this.sessionId) {
          this.captureError('forensic_compression_skipped', new Error('FileSystemAdapter is unavailable.'));
        }
        return false;
      }
      const relative = this.streamPath('forensic', sessionId);
      const compressedRelative = `${relative}.gz`;
      if (await adapter.exists(compressedRelative)) return true;
      if (!(await adapter.exists(relative))) return false;
      const fullInput = path.join(adapter.getBasePath(), relative);
      const fullOutput = path.join(adapter.getBasePath(), compressedRelative);
      const temporary = `${fullOutput}.tmp`;
      await pipeline(fs.createReadStream(fullInput), zlib.createGzip({ level: 6 }), fs.createWriteStream(temporary));
      await fs.promises.rename(temporary, fullOutput);
      if (!this.settings.keepPlainForensicAfterCompression) await fs.promises.unlink(fullInput);
      return true;
    } catch (error) {
      if (captureError && this.isLogging && sessionId === this.sessionId) {
        this.captureError('forensic_compression_failed', error);
        await this.flush();
      } else {
        console.error(`[Markdown Learning Coach / Telemetry] Background forensic compression failed for ${sessionId}`, error);
      }
      return false;
    }
  }

  async writeReadme() {
    const readmePath = normalizePath(`${this.logRoot}/README-v2.txt`);
    if (await this.app.vault.adapter.exists(readmePath)) return;
    const text = [
      'School Research Recorder 6.3 local telemetry output',
      '',
      'session-<id>.json             Session metadata and file dictionary',
      'forensic-raw-<id>.jsonl(.gz)  Compact raw events for reconstruction',
      'research-events-<id>.jsonl    Live semantic PKM events',
      'research-episodes-<id>.jsonl  Aggregated note visits, edit bursts, scrolling, restructuring, idle',
      'checkpoints-<id>.jsonl        File baselines/recovery snapshots, graph and workspace checkpoints',
      'wal-<id>.json                Atomic recovery journal (transient)',
      'recorder-health.json         Latest known local recording health (best effort)',
      'summary-<id>.json             Final session metrics and graph change',
      'errors-<id>.jsonl             Logger errors and dropped records',
      'upload-status-<id>.json        Local upload state; never contains the API token',
      '',
      'All JSONL files contain one independent JSON object per line.',
      'Time field t is milliseconds since session start. q is global order; sq is order inside the stream.',
    ].join('\n');
    await this.app.vault.adapter.write(readmePath, text);
  }
}



return { TelemetrySubsystem, DEFAULT_SETTINGS };
})();

// ---- 91-telemetry-06-telemetry-codec-v4.js ----
// ============================================================================
// Telemetry transport v4 binary codec (pure JS; no Obsidian dependency)
//
// This is a transport codec, not a research schema. Canonical JSON/JSONL remains
// unchanged on disk and is reconstructed by the server. The codec removes
// representation redundancy using dictionaries, context deltas, target
// references and specialized pointer/keyboard payloads before gzip.
// ============================================================================

const V4C_crypto = require('crypto');

const V4C_RECORD_MAGIC = Buffer.from('PKM4RS01', 'ascii');
const V4C_BUNDLE_MAGIC = Buffer.from('PKM4B001', 'ascii');
const V4C_PACK_MAGIC = Buffer.from('PKM4PK01', 'ascii');
const V4C_CODEC_VERSION = 1;

const V4C_TAG_NULL = 0;
const V4C_TAG_FALSE = 1;
const V4C_TAG_TRUE = 2;
const V4C_TAG_INT = 3;
const V4C_TAG_FLOAT64 = 4;
const V4C_TAG_STRING = 5;
const V4C_TAG_ARRAY = 6;
const V4C_TAG_OBJECT = 7;
const V4C_TAG_TARGET = 8;
const V4C_TAG_POINTER = 9;
const V4C_TAG_KEYBOARD = 10;

function v4cSha256Buffer(buffer) {
  return V4C_crypto.createHash('sha256').update(buffer).digest();
}

function v4cIdentityDigest(identity) {
  return v4cSha256Buffer(Buffer.from(String(identity), 'utf8')).subarray(0, 16);
}

function v4cRoundTenths(value) {
  if (value == null || !Number.isFinite(Number(value))) return null;
  return Math.round(Number(value) * 10);
}

function v4cStableTargetKey(target) {
  if (!target || typeof target !== 'object' || Array.isArray(target)) return null;
  const known = ['tag', 'id', 'cls', 'role', 'semantic', 'text'];
  const extra = {};
  for (const key of Object.keys(target).sort()) if (!known.includes(key)) extra[key] = target[key];
  return JSON.stringify([
    target.tag ?? null,
    target.id ?? null,
    Array.isArray(target.cls) ? target.cls : [],
    target.role ?? null,
    target.semantic ?? null,
    target.text ?? null,
    extra,
  ]);
}

class V4CWriter {
  constructor() { this.parts = []; this.length = 0; }
  bytes(value) { const b = Buffer.isBuffer(value) ? value : Buffer.from(value); this.parts.push(b); this.length += b.length; }
  u8(value) { const b = Buffer.allocUnsafe(1); b[0] = Number(value) & 0xff; this.bytes(b); }
  uvar(value) {
    let n = Number(value);
    if (!Number.isSafeInteger(n) || n < 0) throw new Error(`Invalid unsigned varint: ${value}`);
    const out = [];
    while (n >= 128) { out.push((n % 128) + 128); n = Math.floor(n / 128); }
    out.push(n);
    this.bytes(Buffer.from(out));
  }
  svar(value) {
    const n = Number(value);
    if (!Number.isSafeInteger(n)) throw new Error(`Invalid signed varint: ${value}`);
    const zz = n >= 0 ? n * 2 : (-n * 2) - 1;
    this.uvar(zz);
  }
  f64(value) { const b = Buffer.allocUnsafe(8); b.writeDoubleLE(Number(value), 0); this.bytes(b); }
  string(value) { const b = Buffer.from(String(value), 'utf8'); this.uvar(b.length); this.bytes(b); }
  finish() { return Buffer.concat(this.parts, this.length); }
}

class V4CReader {
  constructor(buffer) { this.buffer = Buffer.from(buffer); this.offset = 0; }
  need(n) { if (this.offset + n > this.buffer.length) throw new Error('Unexpected end of v4 binary payload'); }
  bytes(n) { this.need(n); const b = this.buffer.subarray(this.offset, this.offset + n); this.offset += n; return b; }
  u8() { this.need(1); return this.buffer[this.offset++]; }
  uvar() {
    let value = 0; let mul = 1; let count = 0;
    while (true) {
      const byte = this.u8(); count += 1;
      value += (byte & 0x7f) * mul;
      if ((byte & 0x80) === 0) break;
      mul *= 128;
      if (count > 8 || value > Number.MAX_SAFE_INTEGER) throw new Error('Invalid v4 varint');
    }
    return value;
  }
  svar() { const zz = this.uvar(); return (zz % 2 === 0) ? zz / 2 : -((zz + 1) / 2); }
  f64() { this.need(8); const value = this.buffer.readDoubleLE(this.offset); this.offset += 8; return value; }
  string() { const n = this.uvar(); return this.bytes(n).toString('utf8'); }
  done() { return this.offset === this.buffer.length; }
}

function v4cCollectStrings(value, set) {
  if (typeof value === 'string') { set.add(value); return; }
  if (Array.isArray(value)) { for (const item of value) v4cCollectStrings(item, set); return; }
  if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) { set.add(key); v4cCollectStrings(item, set); }
  }
}

function v4cBuildTables(records) {
  const strings = new Set();
  const targets = [];
  const targetMap = new Map();
  for (const record of records) {
    v4cCollectStrings(record, strings);
    const target = record?.x?.target;
    if (target && typeof target === 'object' && !Array.isArray(target)) {
      const key = v4cStableTargetKey(target);
      if (key != null && !targetMap.has(key)) { targetMap.set(key, targets.length); targets.push(target); }
    }
  }
  const stringList = Array.from(strings);
  const stringMap = new Map(stringList.map((value, index) => [value, index]));
  return { strings: stringList, stringMap, targets, targetMap };
}

function v4cWriteStringRef(writer, tables, value) {
  if (value == null) { writer.uvar(0); return; }
  const idx = tables.stringMap.get(String(value));
  if (idx == null) throw new Error(`Missing v4 string dictionary value: ${value}`);
  writer.uvar(idx + 1);
}

function v4cReadStringRef(reader, tables) {
  const encoded = reader.uvar();
  if (encoded === 0) return null;
  const idx = encoded - 1;
  if (idx < 0 || idx >= tables.strings.length) throw new Error('v4 string dictionary index out of range');
  return tables.strings[idx];
}

function v4cWriteTarget(writer, tables, target) {
  v4cWriteStringRef(writer, tables, target?.tag ?? null);
  v4cWriteStringRef(writer, tables, target?.id ?? null);
  const classes = Array.isArray(target?.cls) ? target.cls : [];
  writer.uvar(classes.length);
  for (const cls of classes) v4cWriteStringRef(writer, tables, cls);
  v4cWriteStringRef(writer, tables, target?.role ?? null);
  v4cWriteStringRef(writer, tables, target?.semantic ?? null);
  v4cWriteStringRef(writer, tables, target?.text ?? null);
  const extra = {};
  for (const [key, value] of Object.entries(target ?? {})) {
    if (!['tag', 'id', 'cls', 'role', 'semantic', 'text'].includes(key)) extra[key] = value;
  }
  v4cWriteGeneric(writer, tables, extra, null);
}

function v4cReadTarget(reader, tables) {
  const target = {
    tag: v4cReadStringRef(reader, tables),
    id: v4cReadStringRef(reader, tables),
    cls: Array.from({ length: reader.uvar() }, () => v4cReadStringRef(reader, tables)),
    role: v4cReadStringRef(reader, tables),
    semantic: v4cReadStringRef(reader, tables),
    text: v4cReadStringRef(reader, tables),
  };
  const extra = v4cReadGeneric(reader, tables, null);
  if (extra && typeof extra === 'object' && !Array.isArray(extra)) Object.assign(target, extra);
  return target;
}

function v4cTargetIndex(tables, target) {
  const key = v4cStableTargetKey(target);
  if (key == null) return null;
  const idx = tables.targetMap.get(key);
  return idx == null ? null : idx;
}

function v4cWritePointerPayload(writer, tables, eventName, payload) {
  writer.u8(V4C_TAG_POINTER);
  const isMove = eventName === 'pointermove';
  let flags = 0;
  const X=1, Y=2, SX=4, SXEQ=8, SY=16, SYEQ=32, B_NZ=64, BS_NZ=128,
        PT_NON_MOUSE=256, P_NZ=512, CTRL=1024, SHIFT=2048, ALT=4096, META=8192,
        TARGET=16384, REST=32768, PT_NULL=65536, P_NULL=131072;
  if (Object.prototype.hasOwnProperty.call(payload, 'x')) flags |= X;
  if (Object.prototype.hasOwnProperty.call(payload, 'y')) flags |= Y;
  if (Object.prototype.hasOwnProperty.call(payload, 'sx')) { flags |= SX; if (payload.sx === payload.x) flags |= SXEQ; }
  if (Object.prototype.hasOwnProperty.call(payload, 'sy')) { flags |= SY; if (payload.sy === payload.y) flags |= SYEQ; }
  if (Number(payload.b || 0) !== 0) flags |= B_NZ;
  if (Number(payload.bs || 0) !== 0) flags |= BS_NZ;
  if (Object.prototype.hasOwnProperty.call(payload, 'pt') && payload.pt == null) flags |= PT_NULL;
  else if (payload.pt != null && payload.pt !== 'mouse') flags |= PT_NON_MOUSE;
  if (Object.prototype.hasOwnProperty.call(payload, 'p') && payload.p == null) flags |= P_NULL;
  else if (Number(payload.p || 0) !== 0) flags |= P_NZ;
  if (payload.ctrl === true) flags |= CTRL;
  if (payload.shift === true) flags |= SHIFT;
  if (payload.alt === true) flags |= ALT;
  if (payload.meta === true) flags |= META;
  const targetIndex = v4cTargetIndex(tables, payload.target);
  if (targetIndex != null) flags |= TARGET;
  const known = new Set(['x','y','sx','sy','b','bs','pt','p','ctrl','shift','alt','meta','target']);
  const rest = {};
  for (const [key, value] of Object.entries(payload)) if (!known.has(key)) rest[key] = value;
  if (Object.keys(rest).length) flags |= REST;
  writer.uvar(flags);
  if (flags & X) writer.f64(payload.x);
  if (flags & Y) writer.f64(payload.y);
  if ((flags & SX) && !(flags & SXEQ)) writer.f64(payload.sx);
  if ((flags & SY) && !(flags & SYEQ)) writer.f64(payload.sy);
  if (flags & B_NZ) writer.svar(Math.trunc(Number(payload.b)));
  if (flags & BS_NZ) writer.svar(Math.trunc(Number(payload.bs)));
  if (flags & PT_NON_MOUSE) v4cWriteStringRef(writer, tables, payload.pt);
  if (flags & P_NZ) writer.f64(payload.p);
  if (flags & TARGET) writer.uvar(targetIndex + 1);
  if (flags & REST) v4cWriteGeneric(writer, tables, rest, null);
}

function v4cReadPointerPayload(reader, tables, eventName) {
  const isMove = eventName === 'pointermove';
  const flags = reader.uvar();
  const X=1, Y=2, SX=4, SXEQ=8, SY=16, SYEQ=32, B_NZ=64, BS_NZ=128,
        PT_NON_MOUSE=256, P_NZ=512, CTRL=1024, SHIFT=2048, ALT=4096, META=8192,
        TARGET=16384, REST=32768, PT_NULL=65536, P_NULL=131072;
  const payload = {};
  if (flags & X) payload.x = reader.f64();
  if (flags & Y) payload.y = reader.f64();
  if (flags & SX) payload.sx = (flags & SXEQ) ? payload.x : reader.f64();
  if (flags & SY) payload.sy = (flags & SYEQ) ? payload.y : reader.f64();
  if (!isMove) payload.b = (flags & B_NZ) ? reader.svar() : 0;
  payload.bs = (flags & BS_NZ) ? reader.svar() : 0;
  payload.pt = (flags & PT_NULL) ? null : ((flags & PT_NON_MOUSE) ? v4cReadStringRef(reader, tables) : 'mouse');
  payload.p = (flags & P_NULL) ? null : ((flags & P_NZ) ? reader.f64() : 0);
  if (!isMove) {
    payload.ctrl = Boolean(flags & CTRL);
    payload.shift = Boolean(flags & SHIFT);
    payload.alt = Boolean(flags & ALT);
    payload.meta = Boolean(flags & META);
  }
  if (flags & TARGET) {
    const idx = reader.uvar() - 1;
    if (idx < 0 || idx >= tables.targets.length) throw new Error('v4 target index out of range');
    payload.target = tables.targets[idx];
  }
  if (flags & REST) {
    const rest = v4cReadGeneric(reader, tables, null);
    if (rest && typeof rest === 'object' && !Array.isArray(rest)) Object.assign(payload, rest);
  }
  return payload;
}

function v4cWriteKeyboardPayload(writer, tables, payload) {
  writer.u8(V4C_TAG_KEYBOARD);
  v4cWriteStringRef(writer, tables, payload.key ?? null);
  v4cWriteStringRef(writer, tables, payload.code ?? null);
  let flags = 0;
  const LOC_NZ=1, REP=2, COMP=4, CTRL=8, SHIFT=16, ALT=32, META=64, TARGET=128, REST=256;
  if (Number(payload.loc || 0) !== 0) flags |= LOC_NZ;
  if (payload.rep === true) flags |= REP;
  if (payload.comp === true) flags |= COMP;
  if (payload.ctrl === true) flags |= CTRL;
  if (payload.shift === true) flags |= SHIFT;
  if (payload.alt === true) flags |= ALT;
  if (payload.meta === true) flags |= META;
  const targetIndex = v4cTargetIndex(tables, payload.target);
  if (targetIndex != null) flags |= TARGET;
  const known = new Set(['key','code','loc','rep','comp','ctrl','shift','alt','meta','target']);
  const rest = {};
  for (const [key, value] of Object.entries(payload)) if (!known.has(key)) rest[key] = value;
  if (Object.keys(rest).length) flags |= REST;
  writer.uvar(flags);
  if (flags & LOC_NZ) writer.svar(Math.trunc(Number(payload.loc)));
  if (flags & TARGET) writer.uvar(targetIndex + 1);
  if (flags & REST) v4cWriteGeneric(writer, tables, rest, null);
}

function v4cReadKeyboardPayload(reader, tables) {
  const key = v4cReadStringRef(reader, tables);
  const code = v4cReadStringRef(reader, tables);
  const flags = reader.uvar();
  const LOC_NZ=1, REP=2, COMP=4, CTRL=8, SHIFT=16, ALT=32, META=64, TARGET=128, REST=256;
  const payload = {
    key, code,
    loc: (flags & LOC_NZ) ? reader.svar() : 0,
    rep: Boolean(flags & REP), comp: Boolean(flags & COMP), ctrl: Boolean(flags & CTRL),
    shift: Boolean(flags & SHIFT), alt: Boolean(flags & ALT), meta: Boolean(flags & META),
  };
  if (flags & TARGET) {
    const idx = reader.uvar() - 1;
    if (idx < 0 || idx >= tables.targets.length) throw new Error('v4 target index out of range');
    payload.target = tables.targets[idx];
  }
  if (flags & REST) {
    const rest = v4cReadGeneric(reader, tables, null);
    if (rest && typeof rest === 'object' && !Array.isArray(rest)) Object.assign(payload, rest);
  }
  return payload;
}

function v4cWriteGeneric(writer, tables, value, keyContext = null) {
  if (value == null) { writer.u8(V4C_TAG_NULL); return; }
  if (value === false) { writer.u8(V4C_TAG_FALSE); return; }
  if (value === true) { writer.u8(V4C_TAG_TRUE); return; }
  if (typeof value === 'number') {
    if (Number.isSafeInteger(value)) { writer.u8(V4C_TAG_INT); writer.svar(value); }
    else { writer.u8(V4C_TAG_FLOAT64); writer.f64(value); }
    return;
  }
  if (typeof value === 'string') { writer.u8(V4C_TAG_STRING); v4cWriteStringRef(writer, tables, value); return; }
  if (Array.isArray(value)) {
    writer.u8(V4C_TAG_ARRAY); writer.uvar(value.length);
    for (const item of value) v4cWriteGeneric(writer, tables, item, null);
    return;
  }
  if (typeof value === 'object') {
    if (keyContext === 'target') {
      const idx = v4cTargetIndex(tables, value);
      if (idx != null) { writer.u8(V4C_TAG_TARGET); writer.uvar(idx + 1); return; }
    }
    writer.u8(V4C_TAG_OBJECT);
    const entries = Object.entries(value);
    writer.uvar(entries.length);
    for (const [key, item] of entries) {
      v4cWriteStringRef(writer, tables, key);
      v4cWriteGeneric(writer, tables, item, key);
    }
    return;
  }
  throw new Error(`Unsupported v4 value type: ${typeof value}`);
}

function v4cReadGeneric(reader, tables, keyContext = null) {
  const tag = reader.u8();
  if (tag === V4C_TAG_NULL) return null;
  if (tag === V4C_TAG_FALSE) return false;
  if (tag === V4C_TAG_TRUE) return true;
  if (tag === V4C_TAG_INT) return reader.svar();
  if (tag === V4C_TAG_FLOAT64) return reader.f64();
  if (tag === V4C_TAG_STRING) return v4cReadStringRef(reader, tables);
  if (tag === V4C_TAG_ARRAY) return Array.from({ length: reader.uvar() }, () => v4cReadGeneric(reader, tables, null));
  if (tag === V4C_TAG_OBJECT) {
    const count = reader.uvar(); const out = {};
    for (let i = 0; i < count; i += 1) {
      const key = v4cReadStringRef(reader, tables);
      out[key] = v4cReadGeneric(reader, tables, key);
    }
    return out;
  }
  if (tag === V4C_TAG_TARGET) {
    const idx = reader.uvar() - 1;
    if (idx < 0 || idx >= tables.targets.length) throw new Error('v4 target index out of range');
    return tables.targets[idx];
  }
  throw new Error(`Unsupported v4 generic tag ${tag}`);
}

function v4cWritePayload(writer, tables, eventName, payload) {
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    if (['pointermove','pointerdown','pointerup','click','dblclick'].includes(eventName)) {
      v4cWritePointerPayload(writer, tables, eventName, payload); return;
    }
    if (['keydown','keyup'].includes(eventName)) {
      v4cWriteKeyboardPayload(writer, tables, payload); return;
    }
  }
  v4cWriteGeneric(writer, tables, payload, null);
}

function v4cReadPayload(reader, tables, eventName) {
  const tag = reader.buffer[reader.offset];
  if (tag === V4C_TAG_POINTER) { reader.offset += 1; return v4cReadPointerPayload(reader, tables, eventName); }
  if (tag === V4C_TAG_KEYBOARD) { reader.offset += 1; return v4cReadKeyboardPayload(reader, tables); }
  return v4cReadGeneric(reader, tables, null);
}

function v4cWriteTables(writer, tables) {
  writer.uvar(tables.strings.length);
  for (const value of tables.strings) writer.string(value);
  writer.uvar(tables.targets.length);
  for (const target of tables.targets) v4cWriteTarget(writer, tables, target);
}

function v4cReadTables(reader) {
  const strings = Array.from({ length: reader.uvar() }, () => reader.string());
  const stringMap = new Map(strings.map((value, index) => [value, index]));
  const tables = { strings, stringMap, targets: [], targetMap: new Map() };
  const targetCount = reader.uvar();
  for (let i = 0; i < targetCount; i += 1) tables.targets.push(v4cReadTarget(reader, tables));
  return tables;
}

function v4cGetExtra(record, known) {
  const extra = {};
  for (const [key, value] of Object.entries(record)) if (!known.has(key)) extra[key] = value;
  return extra;
}

function v4cEncodeRecordSet(records, kind = 'event', { identity = '', rawBytes = 0 } = {}) {
  const tables = v4cBuildTables(records);
  const writer = new V4CWriter();
  writer.bytes(V4C_RECORD_MAGIC);
  writer.uvar(V4C_CODEC_VERSION);
  writer.u8(kind === 'episode' ? 1 : 0);
  writer.bytes(v4cIdentityDigest(identity));
  writer.uvar(Math.max(0, Number(rawBytes) || 0));
  writer.uvar(records.length);
  writer.uvar(Math.max(0, Number(records[0]?.q) || 0));
  writer.uvar(Math.max(0, Number(records[records.length - 1]?.q) || 0));
  writer.uvar(Number(records[0]?.v) || 2);
  v4cWriteTables(writer, tables);
  writer.uvar(records.length);

  let previousQ = 0, previousSq = 0, previousT = 0;
  let ce = Symbol('unset'), cc = Symbol('unset'), cs = Symbol('unset'), cf = Symbol('unset'), cl = Symbol('unset'), cp = Symbol('unset');
  for (const record of records) {
    const q = Number(record.q) || 0, sq = Number(record.sq) || 0;
    writer.uvar(Math.max(0, q - previousQ));
    writer.uvar(Math.max(0, sq - previousSq));
    if (kind === 'episode' || record.t0 != null) {
      const t0 = v4cRoundTenths(record.t0) ?? 0;
      const t1 = v4cRoundTenths(record.t1) ?? t0;
      writer.svar(t0 - previousT); writer.svar(t1 - t0); writer.svar(v4cRoundTenths(record.dur) ?? (t1 - t0));
      let mask = 0;
      const e = record.e ?? null, f = Object.prototype.hasOwnProperty.call(record,'f') ? record.f : null, path = record.path ?? null;
      if (e !== ce) mask |= 1;
      if (f !== cf) mask |= 2;
      if (path !== cp) mask |= 4;
      if (Object.prototype.hasOwnProperty.call(record,'src')) mask |= 8;
      if (Object.prototype.hasOwnProperty.call(record,'x')) mask |= 16;
      const extra = v4cGetExtra(record, new Set(['v','q','sq','t0','t1','dur','e','f','path','src','x']));
      if (Object.keys(extra).length) mask |= 32;
      writer.uvar(mask);
      if (mask & 1) v4cWriteStringRef(writer, tables, e);
      if (mask & 2) writer.svar(f == null ? -1 : Number(f));
      if (mask & 4) v4cWriteStringRef(writer, tables, path);
      if (mask & 8) v4cWriteGeneric(writer, tables, record.src, null);
      if (mask & 16) v4cWritePayload(writer, tables, e, record.x);
      if (mask & 32) v4cWriteGeneric(writer, tables, extra, null);
      ce=e; cf=f; cp=path; previousT=t0;
    } else {
      const t = v4cRoundTenths(record.t) ?? 0;
      writer.svar(t - previousT);
      const e=record.e??null, c=record.c??null, s=record.s??null;
      const f=Object.prototype.hasOwnProperty.call(record,'f') ? record.f : null;
      const l=Object.prototype.hasOwnProperty.call(record,'l') ? record.l : null;
      const path=record.path??null;
      let mask=0;
      if(e!==ce) mask|=1; if(c!==cc) mask|=2; if(s!==cs) mask|=4; if(f!==cf) mask|=8; if(l!==cl) mask|=16; if(path!==cp) mask|=32;
      if(Object.prototype.hasOwnProperty.call(record,'src')) mask|=64;
      if(Object.prototype.hasOwnProperty.call(record,'x')) mask|=128;
      const extra=v4cGetExtra(record,new Set(['v','q','sq','t','e','c','s','f','l','path','src','x']));
      if(Object.keys(extra).length) mask|=256;
      writer.uvar(mask);
      if(mask&1) v4cWriteStringRef(writer,tables,e);
      if(mask&2) v4cWriteStringRef(writer,tables,c);
      if(mask&4) v4cWriteStringRef(writer,tables,s);
      if(mask&8) writer.svar(f==null?-1:Number(f));
      if(mask&16) v4cWriteGeneric(writer,tables,l,null);
      if(mask&32) v4cWriteStringRef(writer,tables,path);
      if(mask&64) v4cWriteGeneric(writer,tables,record.src,null);
      if(mask&128) v4cWritePayload(writer,tables,e,record.x);
      if(mask&256) v4cWriteGeneric(writer,tables,extra,null);
      ce=e; cc=c; cs=s; cf=f; cl=l; cp=path; previousT=t;
    }
    previousQ=q; previousSq=sq;
  }
  return writer.finish();
}

function v4cInspectRecordSet(buffer, { identity = null } = {}) {
  const reader = new V4CReader(buffer);
  if (!reader.bytes(8).equals(V4C_RECORD_MAGIC)) throw new Error('Invalid v4 record-set magic');
  const version = reader.uvar(); if (version !== V4C_CODEC_VERSION) throw new Error('Unsupported v4 record-set version');
  const kind = reader.u8() === 1 ? 'episode' : 'event';
  const identityDigest = reader.bytes(16);
  if (identity != null && !identityDigest.equals(v4cIdentityDigest(identity))) throw new Error('v4 record-set identity mismatch');
  return { version, kind, identityDigest, rawBytes: reader.uvar(), eventCount: reader.uvar(), firstQ: reader.uvar(), lastQ: reader.uvar(), recordVersion: reader.uvar(), reader };
}

function v4cDecodeRecordSet(buffer, { identity = null } = {}) {
  const inspected = v4cInspectRecordSet(buffer, { identity });
  const { reader, kind, eventCount, recordVersion: rv } = inspected;
  const tables = v4cReadTables(reader);
  const rowCount = reader.uvar();
  if (rowCount !== eventCount) throw new Error('v4 record-set event count mismatch');
  const result=[];
  let q=0,sq=0,t=0,ce=null,cc=null,cs=null,cf=null,cl=null,cp=null;
  for(let i=0;i<rowCount;i+=1){
    q += reader.uvar(); sq += reader.uvar();
    if(kind==='episode'){
      t += reader.svar(); const t1=t+reader.svar(); const dur=reader.svar(); const mask=reader.uvar();
      if(mask&1) ce=v4cReadStringRef(reader,tables);
      if(mask&2){ const f=reader.svar(); cf=f<0?null:f; }
      if(mask&4) cp=v4cReadStringRef(reader,tables);
      const r={v:rv,q,sq,t0:t/10,t1:t1/10,dur:dur/10,e:ce};
      if(cf!=null) r.f=cf; if(cp!=null) r.path=cp;
      if(mask&8) r.src=v4cReadGeneric(reader,tables,null);
      if(mask&16) r.x=v4cReadPayload(reader,tables,ce);
      if(mask&32){ const ex=v4cReadGeneric(reader,tables,null); if(ex&&typeof ex==='object'&&!Array.isArray(ex)) Object.assign(r,ex); }
      result.push(r);
    }else{
      t += reader.svar(); const mask=reader.uvar();
      if(mask&1) ce=v4cReadStringRef(reader,tables);
      if(mask&2) cc=v4cReadStringRef(reader,tables);
      if(mask&4) cs=v4cReadStringRef(reader,tables);
      if(mask&8){ const f=reader.svar(); cf=f<0?null:f; }
      if(mask&16) cl=v4cReadGeneric(reader,tables,null);
      if(mask&32) cp=v4cReadStringRef(reader,tables);
      const r={v:rv,q,sq,t:t/10,e:ce,c:cc,s:cs};
      if(cf!=null) r.f=cf; if(cl!=null) r.l=cl; if(cp!=null) r.path=cp;
      if(mask&64) r.src=v4cReadGeneric(reader,tables,null);
      if(mask&128) r.x=v4cReadPayload(reader,tables,ce);
      if(mask&256){ const ex=v4cReadGeneric(reader,tables,null); if(ex&&typeof ex==='object'&&!Array.isArray(ex)) Object.assign(r,ex); }
      result.push(r);
    }
  }
  if(!reader.done()) throw new Error('Unexpected trailing v4 record-set bytes');
  return { ...inspected, records: result };
}

function v4cEncodeBundle({ participantId, sessionId, environmentRef, researchSchemaVersion='2.0.0', streams, summary, session, expectedEventCounts }) {
  const writer=new V4CWriter(); writer.bytes(V4C_BUNDLE_MAGIC); writer.uvar(V4C_CODEC_VERSION);
  writer.bytes(v4cIdentityDigest(`${participantId}\0${sessionId}\0bundle`));
  const env=Buffer.from(String(environmentRef),'hex'); if(env.length!==32) throw new Error('Invalid v4 environment hash'); writer.bytes(env);
  writer.string(researchSchemaVersion);
  for(const [name,kind] of [['research','event'],['episodes','episode'],['checkpoints','event'],['errors','event']]){
    const records=streams?.[name]??[];
    const canonical=records.length?`${records.map(r=>JSON.stringify(r)).join('\n')}\n`:'';
    const blob=v4cEncodeRecordSet(records,kind,{identity:`${participantId}\0${sessionId}\0${name}`,rawBytes:Buffer.byteLength(canonical,'utf8')});
    writer.uvar(blob.length); writer.bytes(blob);
  }
  for(const value of [summary,session,expectedEventCounts]){
    const b=Buffer.from(JSON.stringify(value??null),'utf8'); writer.uvar(b.length); writer.bytes(b);
  }
  return writer.finish();
}

function v4cDecodeBundle(buffer,{participantId,sessionId}){
  const reader=new V4CReader(buffer); if(!reader.bytes(8).equals(V4C_BUNDLE_MAGIC)) throw new Error('Invalid v4 bundle magic');
  const version=reader.uvar(); if(version!==V4C_CODEC_VERSION) throw new Error('Unsupported v4 bundle version');
  if(!reader.bytes(16).equals(v4cIdentityDigest(`${participantId}\0${sessionId}\0bundle`))) throw new Error('v4 bundle identity mismatch');
  const environmentRef=reader.bytes(32).toString('hex'); const researchSchemaVersion=reader.string();
  const streams={};
  for(const [name,kind] of [['research','event'],['episodes','episode'],['checkpoints','event'],['errors','event']]){
    const n=reader.uvar(); const blob=reader.bytes(n); streams[name]=v4cDecodeRecordSet(blob,{identity:`${participantId}\0${sessionId}\0${name}`}).records;
  }
  const readJson=()=>{const n=reader.uvar(); return JSON.parse(reader.bytes(n).toString('utf8'));};
  const summary=readJson(), session=readJson(), expectedEventCounts=readJson();
  if(!reader.done()) throw new Error('Unexpected trailing v4 bundle bytes');
  return {version,environmentRef,researchSchemaVersion,streams,summary,session,expectedEventCounts};
}

// ---- 92-telemetry-07-telemetry-transport-v4.js ----
// ============================================================================
// Telemetry transport v4
// Production-oriented, disk-backed transport for IntegratedTelemetry.
//
// Research/storage files remain the canonical local format. Network transport is
// deliberately different: forensic records are delta/dictionary encoded, gzip
// compressed, checksummed and uploaded as durable chunks. Small semantic streams
// are compacted into one gzip bundle. The server reconstructs readable research
// files only after every required component is present and validated.
// ============================================================================

const V4_fs = require('fs');
const V4_path = require('path');
const V4_zlib = require('zlib');
const V4_http = require('http');
const V4_https = require('https');
const V4_crypto = require('crypto');
const V4_readline = require('readline');
const { Worker: V4Worker } = require('worker_threads');
const V4_INLINE_WORKER_SOURCE = "// ============================================================================\n// Telemetry transport v4 binary codec (pure JS; no Obsidian dependency)\n//\n// This is a transport codec, not a research schema. Canonical JSON/JSONL remains\n// unchanged on disk and is reconstructed by the server. The codec removes\n// representation redundancy using dictionaries, context deltas, target\n// references and specialized pointer/keyboard payloads before gzip.\n// ============================================================================\n\nconst V4C_crypto = require('crypto');\n\nconst V4C_RECORD_MAGIC = Buffer.from('PKM4RS01', 'ascii');\nconst V4C_BUNDLE_MAGIC = Buffer.from('PKM4B001', 'ascii');\nconst V4C_PACK_MAGIC = Buffer.from('PKM4PK01', 'ascii');\nconst V4C_CODEC_VERSION = 1;\n\nconst V4C_TAG_NULL = 0;\nconst V4C_TAG_FALSE = 1;\nconst V4C_TAG_TRUE = 2;\nconst V4C_TAG_INT = 3;\nconst V4C_TAG_FLOAT64 = 4;\nconst V4C_TAG_STRING = 5;\nconst V4C_TAG_ARRAY = 6;\nconst V4C_TAG_OBJECT = 7;\nconst V4C_TAG_TARGET = 8;\nconst V4C_TAG_POINTER = 9;\nconst V4C_TAG_KEYBOARD = 10;\n\nfunction v4cSha256Buffer(buffer) {\n  return V4C_crypto.createHash('sha256').update(buffer).digest();\n}\n\nfunction v4cIdentityDigest(identity) {\n  return v4cSha256Buffer(Buffer.from(String(identity), 'utf8')).subarray(0, 16);\n}\n\nfunction v4cRoundTenths(value) {\n  if (value == null || !Number.isFinite(Number(value))) return null;\n  return Math.round(Number(value) * 10);\n}\n\nfunction v4cStableTargetKey(target) {\n  if (!target || typeof target !== 'object' || Array.isArray(target)) return null;\n  const known = ['tag', 'id', 'cls', 'role', 'semantic', 'text'];\n  const extra = {};\n  for (const key of Object.keys(target).sort()) if (!known.includes(key)) extra[key] = target[key];\n  return JSON.stringify([\n    target.tag ?? null,\n    target.id ?? null,\n    Array.isArray(target.cls) ? target.cls : [],\n    target.role ?? null,\n    target.semantic ?? null,\n    target.text ?? null,\n    extra,\n  ]);\n}\n\nclass V4CWriter {\n  constructor() { this.parts = []; this.length = 0; }\n  bytes(value) { const b = Buffer.isBuffer(value) ? value : Buffer.from(value); this.parts.push(b); this.length += b.length; }\n  u8(value) { const b = Buffer.allocUnsafe(1); b[0] = Number(value) & 0xff; this.bytes(b); }\n  uvar(value) {\n    let n = Number(value);\n    if (!Number.isSafeInteger(n) || n < 0) throw new Error(`Invalid unsigned varint: ${value}`);\n    const out = [];\n    while (n >= 128) { out.push((n % 128) + 128); n = Math.floor(n / 128); }\n    out.push(n);\n    this.bytes(Buffer.from(out));\n  }\n  svar(value) {\n    const n = Number(value);\n    if (!Number.isSafeInteger(n)) throw new Error(`Invalid signed varint: ${value}`);\n    const zz = n >= 0 ? n * 2 : (-n * 2) - 1;\n    this.uvar(zz);\n  }\n  f64(value) { const b = Buffer.allocUnsafe(8); b.writeDoubleLE(Number(value), 0); this.bytes(b); }\n  string(value) { const b = Buffer.from(String(value), 'utf8'); this.uvar(b.length); this.bytes(b); }\n  finish() { return Buffer.concat(this.parts, this.length); }\n}\n\nclass V4CReader {\n  constructor(buffer) { this.buffer = Buffer.from(buffer); this.offset = 0; }\n  need(n) { if (this.offset + n > this.buffer.length) throw new Error('Unexpected end of v4 binary payload'); }\n  bytes(n) { this.need(n); const b = this.buffer.subarray(this.offset, this.offset + n); this.offset += n; return b; }\n  u8() { this.need(1); return this.buffer[this.offset++]; }\n  uvar() {\n    let value = 0; let mul = 1; let count = 0;\n    while (true) {\n      const byte = this.u8(); count += 1;\n      value += (byte & 0x7f) * mul;\n      if ((byte & 0x80) === 0) break;\n      mul *= 128;\n      if (count > 8 || value > Number.MAX_SAFE_INTEGER) throw new Error('Invalid v4 varint');\n    }\n    return value;\n  }\n  svar() { const zz = this.uvar(); return (zz % 2 === 0) ? zz / 2 : -((zz + 1) / 2); }\n  f64() { this.need(8); const value = this.buffer.readDoubleLE(this.offset); this.offset += 8; return value; }\n  string() { const n = this.uvar(); return this.bytes(n).toString('utf8'); }\n  done() { return this.offset === this.buffer.length; }\n}\n\nfunction v4cCollectStrings(value, set) {\n  if (typeof value === 'string') { set.add(value); return; }\n  if (Array.isArray(value)) { for (const item of value) v4cCollectStrings(item, set); return; }\n  if (value && typeof value === 'object') {\n    for (const [key, item] of Object.entries(value)) { set.add(key); v4cCollectStrings(item, set); }\n  }\n}\n\nfunction v4cBuildTables(records) {\n  const strings = new Set();\n  const targets = [];\n  const targetMap = new Map();\n  for (const record of records) {\n    v4cCollectStrings(record, strings);\n    const target = record?.x?.target;\n    if (target && typeof target === 'object' && !Array.isArray(target)) {\n      const key = v4cStableTargetKey(target);\n      if (key != null && !targetMap.has(key)) { targetMap.set(key, targets.length); targets.push(target); }\n    }\n  }\n  const stringList = Array.from(strings);\n  const stringMap = new Map(stringList.map((value, index) => [value, index]));\n  return { strings: stringList, stringMap, targets, targetMap };\n}\n\nfunction v4cWriteStringRef(writer, tables, value) {\n  if (value == null) { writer.uvar(0); return; }\n  const idx = tables.stringMap.get(String(value));\n  if (idx == null) throw new Error(`Missing v4 string dictionary value: ${value}`);\n  writer.uvar(idx + 1);\n}\n\nfunction v4cReadStringRef(reader, tables) {\n  const encoded = reader.uvar();\n  if (encoded === 0) return null;\n  const idx = encoded - 1;\n  if (idx < 0 || idx >= tables.strings.length) throw new Error('v4 string dictionary index out of range');\n  return tables.strings[idx];\n}\n\nfunction v4cWriteTarget(writer, tables, target) {\n  v4cWriteStringRef(writer, tables, target?.tag ?? null);\n  v4cWriteStringRef(writer, tables, target?.id ?? null);\n  const classes = Array.isArray(target?.cls) ? target.cls : [];\n  writer.uvar(classes.length);\n  for (const cls of classes) v4cWriteStringRef(writer, tables, cls);\n  v4cWriteStringRef(writer, tables, target?.role ?? null);\n  v4cWriteStringRef(writer, tables, target?.semantic ?? null);\n  v4cWriteStringRef(writer, tables, target?.text ?? null);\n  const extra = {};\n  for (const [key, value] of Object.entries(target ?? {})) {\n    if (!['tag', 'id', 'cls', 'role', 'semantic', 'text'].includes(key)) extra[key] = value;\n  }\n  v4cWriteGeneric(writer, tables, extra, null);\n}\n\nfunction v4cReadTarget(reader, tables) {\n  const target = {\n    tag: v4cReadStringRef(reader, tables),\n    id: v4cReadStringRef(reader, tables),\n    cls: Array.from({ length: reader.uvar() }, () => v4cReadStringRef(reader, tables)),\n    role: v4cReadStringRef(reader, tables),\n    semantic: v4cReadStringRef(reader, tables),\n    text: v4cReadStringRef(reader, tables),\n  };\n  const extra = v4cReadGeneric(reader, tables, null);\n  if (extra && typeof extra === 'object' && !Array.isArray(extra)) Object.assign(target, extra);\n  return target;\n}\n\nfunction v4cTargetIndex(tables, target) {\n  const key = v4cStableTargetKey(target);\n  if (key == null) return null;\n  const idx = tables.targetMap.get(key);\n  return idx == null ? null : idx;\n}\n\nfunction v4cWritePointerPayload(writer, tables, eventName, payload) {\n  writer.u8(V4C_TAG_POINTER);\n  const isMove = eventName === 'pointermove';\n  let flags = 0;\n  const X=1, Y=2, SX=4, SXEQ=8, SY=16, SYEQ=32, B_NZ=64, BS_NZ=128,\n        PT_NON_MOUSE=256, P_NZ=512, CTRL=1024, SHIFT=2048, ALT=4096, META=8192,\n        TARGET=16384, REST=32768, PT_NULL=65536, P_NULL=131072;\n  if (Object.prototype.hasOwnProperty.call(payload, 'x')) flags |= X;\n  if (Object.prototype.hasOwnProperty.call(payload, 'y')) flags |= Y;\n  if (Object.prototype.hasOwnProperty.call(payload, 'sx')) { flags |= SX; if (payload.sx === payload.x) flags |= SXEQ; }\n  if (Object.prototype.hasOwnProperty.call(payload, 'sy')) { flags |= SY; if (payload.sy === payload.y) flags |= SYEQ; }\n  if (Number(payload.b || 0) !== 0) flags |= B_NZ;\n  if (Number(payload.bs || 0) !== 0) flags |= BS_NZ;\n  if (Object.prototype.hasOwnProperty.call(payload, 'pt') && payload.pt == null) flags |= PT_NULL;\n  else if (payload.pt != null && payload.pt !== 'mouse') flags |= PT_NON_MOUSE;\n  if (Object.prototype.hasOwnProperty.call(payload, 'p') && payload.p == null) flags |= P_NULL;\n  else if (Number(payload.p || 0) !== 0) flags |= P_NZ;\n  if (payload.ctrl === true) flags |= CTRL;\n  if (payload.shift === true) flags |= SHIFT;\n  if (payload.alt === true) flags |= ALT;\n  if (payload.meta === true) flags |= META;\n  const targetIndex = v4cTargetIndex(tables, payload.target);\n  if (targetIndex != null) flags |= TARGET;\n  const known = new Set(['x','y','sx','sy','b','bs','pt','p','ctrl','shift','alt','meta','target']);\n  const rest = {};\n  for (const [key, value] of Object.entries(payload)) if (!known.has(key)) rest[key] = value;\n  if (Object.keys(rest).length) flags |= REST;\n  writer.uvar(flags);\n  if (flags & X) writer.f64(payload.x);\n  if (flags & Y) writer.f64(payload.y);\n  if ((flags & SX) && !(flags & SXEQ)) writer.f64(payload.sx);\n  if ((flags & SY) && !(flags & SYEQ)) writer.f64(payload.sy);\n  if (flags & B_NZ) writer.svar(Math.trunc(Number(payload.b)));\n  if (flags & BS_NZ) writer.svar(Math.trunc(Number(payload.bs)));\n  if (flags & PT_NON_MOUSE) v4cWriteStringRef(writer, tables, payload.pt);\n  if (flags & P_NZ) writer.f64(payload.p);\n  if (flags & TARGET) writer.uvar(targetIndex + 1);\n  if (flags & REST) v4cWriteGeneric(writer, tables, rest, null);\n}\n\nfunction v4cReadPointerPayload(reader, tables, eventName) {\n  const isMove = eventName === 'pointermove';\n  const flags = reader.uvar();\n  const X=1, Y=2, SX=4, SXEQ=8, SY=16, SYEQ=32, B_NZ=64, BS_NZ=128,\n        PT_NON_MOUSE=256, P_NZ=512, CTRL=1024, SHIFT=2048, ALT=4096, META=8192,\n        TARGET=16384, REST=32768, PT_NULL=65536, P_NULL=131072;\n  const payload = {};\n  if (flags & X) payload.x = reader.f64();\n  if (flags & Y) payload.y = reader.f64();\n  if (flags & SX) payload.sx = (flags & SXEQ) ? payload.x : reader.f64();\n  if (flags & SY) payload.sy = (flags & SYEQ) ? payload.y : reader.f64();\n  if (!isMove) payload.b = (flags & B_NZ) ? reader.svar() : 0;\n  payload.bs = (flags & BS_NZ) ? reader.svar() : 0;\n  payload.pt = (flags & PT_NULL) ? null : ((flags & PT_NON_MOUSE) ? v4cReadStringRef(reader, tables) : 'mouse');\n  payload.p = (flags & P_NULL) ? null : ((flags & P_NZ) ? reader.f64() : 0);\n  if (!isMove) {\n    payload.ctrl = Boolean(flags & CTRL);\n    payload.shift = Boolean(flags & SHIFT);\n    payload.alt = Boolean(flags & ALT);\n    payload.meta = Boolean(flags & META);\n  }\n  if (flags & TARGET) {\n    const idx = reader.uvar() - 1;\n    if (idx < 0 || idx >= tables.targets.length) throw new Error('v4 target index out of range');\n    payload.target = tables.targets[idx];\n  }\n  if (flags & REST) {\n    const rest = v4cReadGeneric(reader, tables, null);\n    if (rest && typeof rest === 'object' && !Array.isArray(rest)) Object.assign(payload, rest);\n  }\n  return payload;\n}\n\nfunction v4cWriteKeyboardPayload(writer, tables, payload) {\n  writer.u8(V4C_TAG_KEYBOARD);\n  v4cWriteStringRef(writer, tables, payload.key ?? null);\n  v4cWriteStringRef(writer, tables, payload.code ?? null);\n  let flags = 0;\n  const LOC_NZ=1, REP=2, COMP=4, CTRL=8, SHIFT=16, ALT=32, META=64, TARGET=128, REST=256;\n  if (Number(payload.loc || 0) !== 0) flags |= LOC_NZ;\n  if (payload.rep === true) flags |= REP;\n  if (payload.comp === true) flags |= COMP;\n  if (payload.ctrl === true) flags |= CTRL;\n  if (payload.shift === true) flags |= SHIFT;\n  if (payload.alt === true) flags |= ALT;\n  if (payload.meta === true) flags |= META;\n  const targetIndex = v4cTargetIndex(tables, payload.target);\n  if (targetIndex != null) flags |= TARGET;\n  const known = new Set(['key','code','loc','rep','comp','ctrl','shift','alt','meta','target']);\n  const rest = {};\n  for (const [key, value] of Object.entries(payload)) if (!known.has(key)) rest[key] = value;\n  if (Object.keys(rest).length) flags |= REST;\n  writer.uvar(flags);\n  if (flags & LOC_NZ) writer.svar(Math.trunc(Number(payload.loc)));\n  if (flags & TARGET) writer.uvar(targetIndex + 1);\n  if (flags & REST) v4cWriteGeneric(writer, tables, rest, null);\n}\n\nfunction v4cReadKeyboardPayload(reader, tables) {\n  const key = v4cReadStringRef(reader, tables);\n  const code = v4cReadStringRef(reader, tables);\n  const flags = reader.uvar();\n  const LOC_NZ=1, REP=2, COMP=4, CTRL=8, SHIFT=16, ALT=32, META=64, TARGET=128, REST=256;\n  const payload = {\n    key, code,\n    loc: (flags & LOC_NZ) ? reader.svar() : 0,\n    rep: Boolean(flags & REP), comp: Boolean(flags & COMP), ctrl: Boolean(flags & CTRL),\n    shift: Boolean(flags & SHIFT), alt: Boolean(flags & ALT), meta: Boolean(flags & META),\n  };\n  if (flags & TARGET) {\n    const idx = reader.uvar() - 1;\n    if (idx < 0 || idx >= tables.targets.length) throw new Error('v4 target index out of range');\n    payload.target = tables.targets[idx];\n  }\n  if (flags & REST) {\n    const rest = v4cReadGeneric(reader, tables, null);\n    if (rest && typeof rest === 'object' && !Array.isArray(rest)) Object.assign(payload, rest);\n  }\n  return payload;\n}\n\nfunction v4cWriteGeneric(writer, tables, value, keyContext = null) {\n  if (value == null) { writer.u8(V4C_TAG_NULL); return; }\n  if (value === false) { writer.u8(V4C_TAG_FALSE); return; }\n  if (value === true) { writer.u8(V4C_TAG_TRUE); return; }\n  if (typeof value === 'number') {\n    if (Number.isSafeInteger(value)) { writer.u8(V4C_TAG_INT); writer.svar(value); }\n    else { writer.u8(V4C_TAG_FLOAT64); writer.f64(value); }\n    return;\n  }\n  if (typeof value === 'string') { writer.u8(V4C_TAG_STRING); v4cWriteStringRef(writer, tables, value); return; }\n  if (Array.isArray(value)) {\n    writer.u8(V4C_TAG_ARRAY); writer.uvar(value.length);\n    for (const item of value) v4cWriteGeneric(writer, tables, item, null);\n    return;\n  }\n  if (typeof value === 'object') {\n    if (keyContext === 'target') {\n      const idx = v4cTargetIndex(tables, value);\n      if (idx != null) { writer.u8(V4C_TAG_TARGET); writer.uvar(idx + 1); return; }\n    }\n    writer.u8(V4C_TAG_OBJECT);\n    const entries = Object.entries(value);\n    writer.uvar(entries.length);\n    for (const [key, item] of entries) {\n      v4cWriteStringRef(writer, tables, key);\n      v4cWriteGeneric(writer, tables, item, key);\n    }\n    return;\n  }\n  throw new Error(`Unsupported v4 value type: ${typeof value}`);\n}\n\nfunction v4cReadGeneric(reader, tables, keyContext = null) {\n  const tag = reader.u8();\n  if (tag === V4C_TAG_NULL) return null;\n  if (tag === V4C_TAG_FALSE) return false;\n  if (tag === V4C_TAG_TRUE) return true;\n  if (tag === V4C_TAG_INT) return reader.svar();\n  if (tag === V4C_TAG_FLOAT64) return reader.f64();\n  if (tag === V4C_TAG_STRING) return v4cReadStringRef(reader, tables);\n  if (tag === V4C_TAG_ARRAY) return Array.from({ length: reader.uvar() }, () => v4cReadGeneric(reader, tables, null));\n  if (tag === V4C_TAG_OBJECT) {\n    const count = reader.uvar(); const out = {};\n    for (let i = 0; i < count; i += 1) {\n      const key = v4cReadStringRef(reader, tables);\n      out[key] = v4cReadGeneric(reader, tables, key);\n    }\n    return out;\n  }\n  if (tag === V4C_TAG_TARGET) {\n    const idx = reader.uvar() - 1;\n    if (idx < 0 || idx >= tables.targets.length) throw new Error('v4 target index out of range');\n    return tables.targets[idx];\n  }\n  throw new Error(`Unsupported v4 generic tag ${tag}`);\n}\n\nfunction v4cWritePayload(writer, tables, eventName, payload) {\n  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {\n    if (['pointermove','pointerdown','pointerup','click','dblclick'].includes(eventName)) {\n      v4cWritePointerPayload(writer, tables, eventName, payload); return;\n    }\n    if (['keydown','keyup'].includes(eventName)) {\n      v4cWriteKeyboardPayload(writer, tables, payload); return;\n    }\n  }\n  v4cWriteGeneric(writer, tables, payload, null);\n}\n\nfunction v4cReadPayload(reader, tables, eventName) {\n  const tag = reader.buffer[reader.offset];\n  if (tag === V4C_TAG_POINTER) { reader.offset += 1; return v4cReadPointerPayload(reader, tables, eventName); }\n  if (tag === V4C_TAG_KEYBOARD) { reader.offset += 1; return v4cReadKeyboardPayload(reader, tables); }\n  return v4cReadGeneric(reader, tables, null);\n}\n\nfunction v4cWriteTables(writer, tables) {\n  writer.uvar(tables.strings.length);\n  for (const value of tables.strings) writer.string(value);\n  writer.uvar(tables.targets.length);\n  for (const target of tables.targets) v4cWriteTarget(writer, tables, target);\n}\n\nfunction v4cReadTables(reader) {\n  const strings = Array.from({ length: reader.uvar() }, () => reader.string());\n  const stringMap = new Map(strings.map((value, index) => [value, index]));\n  const tables = { strings, stringMap, targets: [], targetMap: new Map() };\n  const targetCount = reader.uvar();\n  for (let i = 0; i < targetCount; i += 1) tables.targets.push(v4cReadTarget(reader, tables));\n  return tables;\n}\n\nfunction v4cGetExtra(record, known) {\n  const extra = {};\n  for (const [key, value] of Object.entries(record)) if (!known.has(key)) extra[key] = value;\n  return extra;\n}\n\nfunction v4cEncodeRecordSet(records, kind = 'event', { identity = '', rawBytes = 0 } = {}) {\n  const tables = v4cBuildTables(records);\n  const writer = new V4CWriter();\n  writer.bytes(V4C_RECORD_MAGIC);\n  writer.uvar(V4C_CODEC_VERSION);\n  writer.u8(kind === 'episode' ? 1 : 0);\n  writer.bytes(v4cIdentityDigest(identity));\n  writer.uvar(Math.max(0, Number(rawBytes) || 0));\n  writer.uvar(records.length);\n  writer.uvar(Math.max(0, Number(records[0]?.q) || 0));\n  writer.uvar(Math.max(0, Number(records[records.length - 1]?.q) || 0));\n  writer.uvar(Number(records[0]?.v) || 2);\n  v4cWriteTables(writer, tables);\n  writer.uvar(records.length);\n\n  let previousQ = 0, previousSq = 0, previousT = 0;\n  let ce = Symbol('unset'), cc = Symbol('unset'), cs = Symbol('unset'), cf = Symbol('unset'), cl = Symbol('unset'), cp = Symbol('unset');\n  for (const record of records) {\n    const q = Number(record.q) || 0, sq = Number(record.sq) || 0;\n    writer.uvar(Math.max(0, q - previousQ));\n    writer.uvar(Math.max(0, sq - previousSq));\n    if (kind === 'episode' || record.t0 != null) {\n      const t0 = v4cRoundTenths(record.t0) ?? 0;\n      const t1 = v4cRoundTenths(record.t1) ?? t0;\n      writer.svar(t0 - previousT); writer.svar(t1 - t0); writer.svar(v4cRoundTenths(record.dur) ?? (t1 - t0));\n      let mask = 0;\n      const e = record.e ?? null, f = Object.prototype.hasOwnProperty.call(record,'f') ? record.f : null, path = record.path ?? null;\n      if (e !== ce) mask |= 1;\n      if (f !== cf) mask |= 2;\n      if (path !== cp) mask |= 4;\n      if (Object.prototype.hasOwnProperty.call(record,'src')) mask |= 8;\n      if (Object.prototype.hasOwnProperty.call(record,'x')) mask |= 16;\n      const extra = v4cGetExtra(record, new Set(['v','q','sq','t0','t1','dur','e','f','path','src','x']));\n      if (Object.keys(extra).length) mask |= 32;\n      writer.uvar(mask);\n      if (mask & 1) v4cWriteStringRef(writer, tables, e);\n      if (mask & 2) writer.svar(f == null ? -1 : Number(f));\n      if (mask & 4) v4cWriteStringRef(writer, tables, path);\n      if (mask & 8) v4cWriteGeneric(writer, tables, record.src, null);\n      if (mask & 16) v4cWritePayload(writer, tables, e, record.x);\n      if (mask & 32) v4cWriteGeneric(writer, tables, extra, null);\n      ce=e; cf=f; cp=path; previousT=t0;\n    } else {\n      const t = v4cRoundTenths(record.t) ?? 0;\n      writer.svar(t - previousT);\n      const e=record.e??null, c=record.c??null, s=record.s??null;\n      const f=Object.prototype.hasOwnProperty.call(record,'f') ? record.f : null;\n      const l=Object.prototype.hasOwnProperty.call(record,'l') ? record.l : null;\n      const path=record.path??null;\n      let mask=0;\n      if(e!==ce) mask|=1; if(c!==cc) mask|=2; if(s!==cs) mask|=4; if(f!==cf) mask|=8; if(l!==cl) mask|=16; if(path!==cp) mask|=32;\n      if(Object.prototype.hasOwnProperty.call(record,'src')) mask|=64;\n      if(Object.prototype.hasOwnProperty.call(record,'x')) mask|=128;\n      const extra=v4cGetExtra(record,new Set(['v','q','sq','t','e','c','s','f','l','path','src','x']));\n      if(Object.keys(extra).length) mask|=256;\n      writer.uvar(mask);\n      if(mask&1) v4cWriteStringRef(writer,tables,e);\n      if(mask&2) v4cWriteStringRef(writer,tables,c);\n      if(mask&4) v4cWriteStringRef(writer,tables,s);\n      if(mask&8) writer.svar(f==null?-1:Number(f));\n      if(mask&16) v4cWriteGeneric(writer,tables,l,null);\n      if(mask&32) v4cWriteStringRef(writer,tables,path);\n      if(mask&64) v4cWriteGeneric(writer,tables,record.src,null);\n      if(mask&128) v4cWritePayload(writer,tables,e,record.x);\n      if(mask&256) v4cWriteGeneric(writer,tables,extra,null);\n      ce=e; cc=c; cs=s; cf=f; cl=l; cp=path; previousT=t;\n    }\n    previousQ=q; previousSq=sq;\n  }\n  return writer.finish();\n}\n\nfunction v4cInspectRecordSet(buffer, { identity = null } = {}) {\n  const reader = new V4CReader(buffer);\n  if (!reader.bytes(8).equals(V4C_RECORD_MAGIC)) throw new Error('Invalid v4 record-set magic');\n  const version = reader.uvar(); if (version !== V4C_CODEC_VERSION) throw new Error('Unsupported v4 record-set version');\n  const kind = reader.u8() === 1 ? 'episode' : 'event';\n  const identityDigest = reader.bytes(16);\n  if (identity != null && !identityDigest.equals(v4cIdentityDigest(identity))) throw new Error('v4 record-set identity mismatch');\n  return { version, kind, identityDigest, rawBytes: reader.uvar(), eventCount: reader.uvar(), firstQ: reader.uvar(), lastQ: reader.uvar(), recordVersion: reader.uvar(), reader };\n}\n\nfunction v4cDecodeRecordSet(buffer, { identity = null } = {}) {\n  const inspected = v4cInspectRecordSet(buffer, { identity });\n  const { reader, kind, eventCount, recordVersion: rv } = inspected;\n  const tables = v4cReadTables(reader);\n  const rowCount = reader.uvar();\n  if (rowCount !== eventCount) throw new Error('v4 record-set event count mismatch');\n  const result=[];\n  let q=0,sq=0,t=0,ce=null,cc=null,cs=null,cf=null,cl=null,cp=null;\n  for(let i=0;i<rowCount;i+=1){\n    q += reader.uvar(); sq += reader.uvar();\n    if(kind==='episode'){\n      t += reader.svar(); const t1=t+reader.svar(); const dur=reader.svar(); const mask=reader.uvar();\n      if(mask&1) ce=v4cReadStringRef(reader,tables);\n      if(mask&2){ const f=reader.svar(); cf=f<0?null:f; }\n      if(mask&4) cp=v4cReadStringRef(reader,tables);\n      const r={v:rv,q,sq,t0:t/10,t1:t1/10,dur:dur/10,e:ce};\n      if(cf!=null) r.f=cf; if(cp!=null) r.path=cp;\n      if(mask&8) r.src=v4cReadGeneric(reader,tables,null);\n      if(mask&16) r.x=v4cReadPayload(reader,tables,ce);\n      if(mask&32){ const ex=v4cReadGeneric(reader,tables,null); if(ex&&typeof ex==='object'&&!Array.isArray(ex)) Object.assign(r,ex); }\n      result.push(r);\n    }else{\n      t += reader.svar(); const mask=reader.uvar();\n      if(mask&1) ce=v4cReadStringRef(reader,tables);\n      if(mask&2) cc=v4cReadStringRef(reader,tables);\n      if(mask&4) cs=v4cReadStringRef(reader,tables);\n      if(mask&8){ const f=reader.svar(); cf=f<0?null:f; }\n      if(mask&16) cl=v4cReadGeneric(reader,tables,null);\n      if(mask&32) cp=v4cReadStringRef(reader,tables);\n      const r={v:rv,q,sq,t:t/10,e:ce,c:cc,s:cs};\n      if(cf!=null) r.f=cf; if(cl!=null) r.l=cl; if(cp!=null) r.path=cp;\n      if(mask&64) r.src=v4cReadGeneric(reader,tables,null);\n      if(mask&128) r.x=v4cReadPayload(reader,tables,ce);\n      if(mask&256){ const ex=v4cReadGeneric(reader,tables,null); if(ex&&typeof ex==='object'&&!Array.isArray(ex)) Object.assign(r,ex); }\n      result.push(r);\n    }\n  }\n  if(!reader.done()) throw new Error('Unexpected trailing v4 record-set bytes');\n  return { ...inspected, records: result };\n}\n\nfunction v4cEncodeBundle({ participantId, sessionId, environmentRef, researchSchemaVersion='2.0.0', streams, summary, session, expectedEventCounts }) {\n  const writer=new V4CWriter(); writer.bytes(V4C_BUNDLE_MAGIC); writer.uvar(V4C_CODEC_VERSION);\n  writer.bytes(v4cIdentityDigest(`${participantId}\\0${sessionId}\\0bundle`));\n  const env=Buffer.from(String(environmentRef),'hex'); if(env.length!==32) throw new Error('Invalid v4 environment hash'); writer.bytes(env);\n  writer.string(researchSchemaVersion);\n  for(const [name,kind] of [['research','event'],['episodes','episode'],['checkpoints','event'],['errors','event']]){\n    const records=streams?.[name]??[];\n    const canonical=records.length?`${records.map(r=>JSON.stringify(r)).join('\\n')}\\n`:'';\n    const blob=v4cEncodeRecordSet(records,kind,{identity:`${participantId}\\0${sessionId}\\0${name}`,rawBytes:Buffer.byteLength(canonical,'utf8')});\n    writer.uvar(blob.length); writer.bytes(blob);\n  }\n  for(const value of [summary,session,expectedEventCounts]){\n    const b=Buffer.from(JSON.stringify(value??null),'utf8'); writer.uvar(b.length); writer.bytes(b);\n  }\n  return writer.finish();\n}\n\nfunction v4cDecodeBundle(buffer,{participantId,sessionId}){\n  const reader=new V4CReader(buffer); if(!reader.bytes(8).equals(V4C_BUNDLE_MAGIC)) throw new Error('Invalid v4 bundle magic');\n  const version=reader.uvar(); if(version!==V4C_CODEC_VERSION) throw new Error('Unsupported v4 bundle version');\n  if(!reader.bytes(16).equals(v4cIdentityDigest(`${participantId}\\0${sessionId}\\0bundle`))) throw new Error('v4 bundle identity mismatch');\n  const environmentRef=reader.bytes(32).toString('hex'); const researchSchemaVersion=reader.string();\n  const streams={};\n  for(const [name,kind] of [['research','event'],['episodes','episode'],['checkpoints','event'],['errors','event']]){\n    const n=reader.uvar(); const blob=reader.bytes(n); streams[name]=v4cDecodeRecordSet(blob,{identity:`${participantId}\\0${sessionId}\\0${name}`}).records;\n  }\n  const readJson=()=>{const n=reader.uvar(); return JSON.parse(reader.bytes(n).toString('utf8'));};\n  const summary=readJson(), session=readJson(), expectedEventCounts=readJson();\n  if(!reader.done()) throw new Error('Unexpected trailing v4 bundle bytes');\n  return {version,environmentRef,researchSchemaVersion,streams,summary,session,expectedEventCounts};\n}\n\n\n\nconst { parentPort } = require('worker_threads');\nconst V4W_zlib = require('zlib');\nconst V4W_fs = require('fs');\n\nfunction v4wParseJsonl(text) {\n  const out = [];\n  for (const line of String(text || '').split(/\\r?\\n/)) {\n    if (line.trim()) out.push(JSON.parse(line));\n  }\n  return out;\n}\n\nfunction v4wReadJsonl(pathname) {\n  if (!pathname) return [];\n  try { return v4wParseJsonl(V4W_fs.readFileSync(pathname, 'utf8')); }\n  catch (error) { if (error && error.code === 'ENOENT') return []; throw error; }\n}\n\nfunction v4wRoundTenths(value) {\n  if (value == null || !Number.isFinite(Number(value))) return null;\n  return Math.round(Number(value) * 10);\n}\n\nfunction v4wDictIndex(map, list, value) {\n  if (value == null) return null;\n  const key = String(value);\n  if (!map.has(key)) { map.set(key, list.length); list.push(value); }\n  return map.get(key);\n}\n\nfunction v4wCompactRecords(records, kind = 'event') {\n  const eventDict = [], categoryDict = [], sourceDict = [], pathDict = [];\n  const eventMap = new Map(), categoryMap = new Map(), sourceMap = new Map(), pathMap = new Map();\n  const rows = [];\n  let previousQ = 0, previousSq = 0, previousT = 0;\n  for (const record of records) {\n    const q = Number(record.q) || 0, sq = Number(record.sq) || 0;\n    if (kind === 'episode' || record.t0 != null) {\n      const t0 = v4wRoundTenths(record.t0) ?? 0;\n      const t1 = v4wRoundTenths(record.t1) ?? t0;\n      const dur = v4wRoundTenths(record.dur) ?? Math.max(0, t1 - t0);\n      const known = new Set(['v','q','sq','t0','t1','dur','e','f','path','src','x']);\n      const extra = {};\n      for (const [key,value] of Object.entries(record)) if (!known.has(key)) extra[key] = value;\n      const row = [\n        q - previousQ, sq - previousSq, t0 - previousT, t1 - t0, dur,\n        v4wDictIndex(eventMap,eventDict,record.e), record.f ?? null,\n        v4wDictIndex(pathMap,pathDict,record.path), record.src ?? null, record.x ?? null,\n        Object.keys(extra).length ? extra : null,\n      ];\n      while (row.length && row[row.length - 1] == null) row.pop();\n      rows.push(row); previousT = t0;\n    } else {\n      const t = v4wRoundTenths(record.t) ?? 0;\n      const known = new Set(['v','q','sq','t','e','c','s','f','l','path','src','x']);\n      const extra = {};\n      for (const [key,value] of Object.entries(record)) if (!known.has(key)) extra[key] = value;\n      const row = [\n        q - previousQ, sq - previousSq, t - previousT,\n        v4wDictIndex(eventMap,eventDict,record.e),\n        v4wDictIndex(categoryMap,categoryDict,record.c),\n        v4wDictIndex(sourceMap,sourceDict,record.s),\n        record.f ?? null, record.l ?? null, v4wDictIndex(pathMap,pathDict,record.path),\n        record.src ?? null, record.x ?? null, Object.keys(extra).length ? extra : null,\n      ];\n      while (row.length && row[row.length - 1] == null) row.pop();\n      rows.push(row); previousT = t;\n    }\n    previousQ = q; previousSq = sq;\n  }\n  return {\n    f: 'pkm-t3-records', v: 1, k: kind === 'episode' ? 'p' : 'e', rv: records[0]?.v ?? 2,\n    d: { e: eventDict, c: categoryDict, s: sourceDict, p: pathDict }, r: rows,\n  };\n}\n\nfunction v4wEncodeBundle(message) {\n  const streams = {\n    research: v4wReadJsonl(message.paths?.research),\n    episodes: v4wReadJsonl(message.paths?.episodes),\n    checkpoints: v4wReadJsonl(message.paths?.checkpoints),\n    errors: v4wReadJsonl(message.paths?.errors),\n  };\n  const args = {\n    participantId: String(message.participantId || ''),\n    sessionId: String(message.sessionId || ''),\n    environmentRef: String(message.environmentRef || ''),\n    researchSchemaVersion: String(message.researchSchemaVersion || '2.0.0'),\n    streams,\n    summary: message.summary || {},\n    session: message.session || {},\n    expectedEventCounts: message.expectedEventCounts || null,\n  };\n  const binary = v4cEncodeBundle(args);\n  const binaryCompressed = V4W_zlib.gzipSync(binary, { level: 6 });\n  const jsonBundle = {\n    f: 'pkm-t4-bundle-json', v: 1,\n    participant_id: args.participantId,\n    session_id: args.sessionId,\n    research_schema_version: args.researchSchemaVersion,\n    environment_ref: args.environmentRef,\n    streams: {\n      research: v4wCompactRecords(streams.research, 'event'),\n      episodes: v4wCompactRecords(streams.episodes, 'episode'),\n      checkpoints: v4wCompactRecords(streams.checkpoints, 'event'),\n      errors: v4wCompactRecords(streams.errors, 'event'),\n    },\n    summary: args.summary,\n    session: args.session,\n    expected_event_counts: args.expectedEventCounts,\n  };\n  const jsonCompressed = V4W_zlib.gzipSync(Buffer.from(JSON.stringify(jsonBundle), 'utf8'), { level: 6 });\n  if (binaryCompressed.length < jsonCompressed.length) {\n    return { compressed: binaryCompressed, codec: 'pkm-v4-bundle-bin1', streamCounts: Object.fromEntries(Object.entries(streams).map(([k,v]) => [k,v.length])) };\n  }\n  return { compressed: jsonCompressed, codec: 'pkm-v4-bundle-json1', streamCounts: Object.fromEntries(Object.entries(streams).map(([k,v]) => [k,v.length])) };\n}\n\nparentPort.on('message', (message) => {\n  try {\n    if (!message || !message.type) throw new Error('Unsupported worker request');\n    if (message.type === 'encode-forensic') {\n      const rawText = String(message.rawText || '');\n      const records = v4wParseJsonl(rawText);\n      const binary = v4cEncodeRecordSet(records, 'event', {\n        identity: String(message.identity || ''),\n        rawBytes: Buffer.byteLength(rawText, 'utf8'),\n      });\n      const compressed = V4W_zlib.gzipSync(binary, { level: 6 });\n      parentPort.postMessage({\n        id: message.id, ok: true, operation: 'encode-forensic', compressed,\n        rawBytes: Buffer.byteLength(rawText, 'utf8'), eventCount: records.length,\n        firstQ: records[0]?.q ?? null, lastQ: records[records.length - 1]?.q ?? null,\n      });\n      return;\n    }\n    if (message.type === 'encode-bundle') {\n      const result = v4wEncodeBundle(message);\n      parentPort.postMessage({ id: message.id, ok: true, operation: 'encode-bundle', ...result });\n      return;\n    }\n    throw new Error('Unsupported worker request');\n  } catch (error) {\n    parentPort.postMessage({ id: message?.id, ok: false, error: { name: error?.name || 'Error', message: String(error?.message || error), stack: error?.stack || null } });\n  }\n});\n";
const { FileSystemAdapter: V4FileSystemAdapter, Notice: V4Notice } = require('obsidian');

const V4_TRANSPORT_VERSION = 4;
const V4_STATE_SCHEMA = '4.0.0';
// Chunk-pack magic is defined by the v4 codec file.
const V4_PACK_MAGIC = V4C_PACK_MAGIC;
const V4_CHUNK_TARGET_BYTES = 256 * 1024;
const V4_CHUNK_TIMER_MS = 10 * 1000;
const V4_CHUNK_MAX_AGE_MS = 60 * 1000;
const V4_MAX_BATCH_CHUNKS = 4;
const V4_MAX_BATCH_COMPRESSED_BYTES = 1024 * 1024;
const V4_RETRY_BASE_MS = 3000;
const V4_RETRY_MAX_MS = 5 * 60 * 1000;
const V4_WORKER_TICK_MS = 10 * 1000;
const V4_FIRST_RETRY_MS = 1500;
// Transport v4.1 is wire-compatible with stored v4 chunks. Only request scheduling
// and optional multipart bundle upload are new; never recompress a queued chunk.
const V4_MIN_PACK_BYTES = 64 * 1024;
const V4_BUNDLE_PART_BYTES = 128 * 1024;
const V4_MAX_RESPONSE_BYTES = 2 * 1024 * 1024;

function v4ProtocolError(message, status = 0) {
  const error = new Error(message);
  error.httpStatus = status;
  error.protocol = true;
  return error;
}
function v4RetryAfterMs(header) {
  if (!header) return null;
  const seconds = Number(header);
  const ms = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(header) - Date.now();
  return Number.isFinite(ms) && ms >= 0 ? Math.min(ms, 24 * 3600 * 1000) : null;
}
function v4NetworkProfile(telemetry) {
  return telemetry.v4Network ||= { targetBytes: V4_MAX_BATCH_COMPRESSED_BYTES, successes: 0, failures: 0, throughputBps: null, lastLatencyMs: null };
}
function v4ObserveTransfer(telemetry, bytes, ms) {
  const profile = v4NetworkProfile(telemetry);
  const rate = 1000 * bytes / Math.max(ms, 1);
  profile.throughputBps = profile.throughputBps == null ? rate : profile.throughputBps * 0.75 + rate * 0.25;
  profile.lastLatencyMs = ms;
  profile.successes++;
  profile.failures = 0;
  // Additive increase, multiplicative decrease: slow links are not flooded.
  if (profile.throughputBps < 16 * 1024 || ms > 30000) {
    profile.targetBytes = Math.max(V4_MIN_PACK_BYTES, Math.floor(profile.targetBytes / 2));
  } else if (profile.successes % 3 === 0 && ms < 20000) {
    profile.targetBytes = Math.min(V4_MAX_BATCH_COMPRESSED_BYTES, profile.targetBytes + 64 * 1024);
  }
}
function v4ObserveFailure(telemetry) {
  const profile = v4NetworkProfile(telemetry);
  profile.failures++;
  profile.successes = 0;
  profile.targetBytes = Math.max(V4_MIN_PACK_BYTES, Math.floor(profile.targetBytes / 2));
}
function v4ClassifyError(error) {
  const status = Number(error?.httpStatus || 0);
  if (status === 409 && ['missing_metadata','missing_chunks','missing_chunk_file'].includes(error?.response?.json?.detail?.code)) return 'transient';
  if (error?.protocol || [400, 403, 409, 413, 422].includes(status)) return 'blocked';
  if (status === 401) return 'auth_blocked';
  return 'transient';
}

IntegratedTelemetry.DEFAULT_SETTINGS.uploadChunkIntervalSeconds = 60;
IntegratedTelemetry.DEFAULT_SETTINGS.uploadChunkTargetBytes = V4_CHUNK_TARGET_BYTES;
IntegratedTelemetry.DEFAULT_SETTINGS.transportVersion = V4_TRANSPORT_VERSION;

const V4Telemetry = IntegratedTelemetry.TelemetrySubsystem;
const V4LegacyFlush = V4Telemetry.prototype.flush;
const V4LegacyMigrateSettings = V4Telemetry.prototype.migrateSettings;

V4Telemetry.prototype.migrateSettings = function () {
  V4LegacyMigrateSettings.call(this);
  // Transport tuning is application-managed. Upgrade older 15 s / 128 KiB values
  // automatically so existing installations actually receive the v4 batching model.
  this.settings.transportVersion = V4_TRANSPORT_VERSION;
  this.settings.uploadChunkIntervalSeconds = 60;
  this.settings.uploadChunkTargetBytes = V4_CHUNK_TARGET_BYTES;
  this.settings.uploadMetadataIds = Array.isArray(this.settings.uploadMetadataIds) ? this.settings.uploadMetadataIds.slice(-16) : [];
};

function v4Json(value) {
  return JSON.stringify(value);
}

function v4Error(error) {
  if (error instanceof Error) {
    return { name: error.name, message: error.message, stack: error.stack ?? null };
  }
  return { name: typeof error, message: String(error), stack: null };
}

function v4Sha256Buffer(buffer) {
  return V4_crypto.createHash('sha256').update(buffer).digest('hex');
}
async function v4Sha256File(filename) {
  const digest = V4_crypto.createHash('sha256');
  for await (const chunk of V4_fs.createReadStream(filename, {highWaterMark:64*1024})) digest.update(chunk);
  return digest.digest('hex');
}

function v4Gzip(buffer) {
  return new Promise((resolve, reject) => {
    V4_zlib.gzip(buffer, { level: 6 }, (error, output) => error ? reject(error) : resolve(output));
  });
}

function v4Gunzip(buffer) {
  return new Promise((resolve, reject) => {
    V4_zlib.gunzip(buffer, (error, output) => error ? reject(error) : resolve(output));
  });
}

function v4RoundTenths(value) {
  if (value == null || !Number.isFinite(Number(value))) return null;
  return Math.round(Number(value) * 10);
}

function v4RestoreTenths(value) {
  return value == null ? null : Number(value) / 10;
}

function v4DictIndex(map, list, value) {
  if (value == null) return null;
  const key = String(value);
  if (!map.has(key)) {
    map.set(key, list.length);
    list.push(value);
  }
  return map.get(key);
}

function v4CompactRecords(records, kind = 'event') {
  const eventDict = [];
  const categoryDict = [];
  const sourceDict = [];
  const pathDict = [];
  const eventMap = new Map();
  const categoryMap = new Map();
  const sourceMap = new Map();
  const pathMap = new Map();
  const rows = [];
  let previousQ = 0;
  let previousSq = 0;
  let previousT = 0;

  for (const record of records) {
    const q = Number(record.q) || 0;
    const sq = Number(record.sq) || 0;
    if (kind === 'episode' || record.t0 != null) {
      const t0 = v4RoundTenths(record.t0) ?? 0;
      const t1 = v4RoundTenths(record.t1) ?? t0;
      const dur = v4RoundTenths(record.dur) ?? Math.max(0, t1 - t0);
      const known = new Set(['v', 'q', 'sq', 't0', 't1', 'dur', 'e', 'f', 'path', 'src', 'x']);
      const extra = {};
      for (const [key, value] of Object.entries(record)) if (!known.has(key)) extra[key] = value;
      const row = [
        q - previousQ,
        sq - previousSq,
        t0 - previousT,
        t1 - t0,
        dur,
        v4DictIndex(eventMap, eventDict, record.e),
        record.f ?? null,
        v4DictIndex(pathMap, pathDict, record.path),
        record.src ?? null,
        record.x ?? null,
        Object.keys(extra).length ? extra : null,
      ];
      while (row.length && row[row.length - 1] == null) row.pop();
      rows.push(row);
      previousT = t0;
    } else {
      const t = v4RoundTenths(record.t) ?? 0;
      const known = new Set(['v', 'q', 'sq', 't', 'e', 'c', 's', 'f', 'l', 'path', 'src', 'x']);
      const extra = {};
      for (const [key, value] of Object.entries(record)) if (!known.has(key)) extra[key] = value;
      const row = [
        q - previousQ,
        sq - previousSq,
        t - previousT,
        v4DictIndex(eventMap, eventDict, record.e),
        v4DictIndex(categoryMap, categoryDict, record.c),
        v4DictIndex(sourceMap, sourceDict, record.s),
        record.f ?? null,
        record.l ?? null,
        v4DictIndex(pathMap, pathDict, record.path),
        record.src ?? null,
        record.x ?? null,
        Object.keys(extra).length ? extra : null,
      ];
      while (row.length && row[row.length - 1] == null) row.pop();
      rows.push(row);
      previousT = t;
    }
    previousQ = q;
    previousSq = sq;
  }

  return {
    f: 'pkm-t3-records',
    v: 1,
    k: kind === 'episode' ? 'p' : 'e',
    rv: records[0]?.v ?? 2,
    d: { e: eventDict, c: categoryDict, s: sourceDict, p: pathDict },
    r: rows,
  };
}

function v4ParseJsonl(text) {
  const records = [];
  for (const line of String(text ?? '').split(/\r?\n/)) {
    if (!line.trim()) continue;
    records.push(JSON.parse(line));
  }
  return records;
}

function v4CountByEvent(records) {
  const counts = {};
  for (const record of records) {
    const key = String(record?.e ?? 'unknown');
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

function v4SplitJsonlByBytes(text, targetBytes) {
  const output = [];
  let lines = [];
  let bytes = 0;
  for (const rawLine of String(text ?? '').split(/(?<=\n)/)) {
    if (!rawLine) continue;
    const lineBytes = Buffer.byteLength(rawLine, 'utf8');
    if (lines.length && bytes + lineBytes > targetBytes) {
      output.push(lines.join(''));
      lines = [];
      bytes = 0;
    }
    lines.push(rawLine);
    bytes += lineBytes;
  }
  if (lines.length) output.push(lines.join(''));
  return output.filter((item) => item.trim().length > 0);
}

function v4BackoffMs(failures) {
  const exponent = Math.max(0, Math.min(8, Number(failures) || 0));
  const base = Math.min(V4_RETRY_MAX_MS, V4_RETRY_BASE_MS * (2 ** exponent));
  const jitter = 0.8 + Math.random() * 0.4;
  return Math.round(base * jitter);
}

V4Telemetry.prototype.v4Adapter = function () {
  const adapter = this.app.vault.adapter;
  if (!(adapter instanceof V4FileSystemAdapter)) {
    throw new Error('Telemetry transport v4 requires Obsidian Desktop with FileSystemAdapter.');
  }
  return adapter;
};

V4Telemetry.prototype.v4FullPath = function (relativePath) {
  return V4_path.join(this.v4Adapter().getBasePath(), relativePath);
};

V4Telemetry.prototype.v4TransportRoot = function () {
  return `${this.logRoot}/.transport-v4`;
};

V4Telemetry.prototype.v4SessionDir = function (sessionId) {
  return `${this.v4TransportRoot()}/${sessionId}`;
};

V4Telemetry.prototype.v4StatePath = function (sessionId) {
  return `${this.v4SessionDir(sessionId)}/state.json`;
};

V4Telemetry.prototype.v4PendingPath = function (sessionId) {
  return `${this.v4SessionDir(sessionId)}/forensic.pending.jsonl`;
};

V4Telemetry.prototype.v4RawDir = function (sessionId) {
  return `${this.v4SessionDir(sessionId)}/raw`;
};

V4Telemetry.prototype.v4ChunkDir = function (sessionId) {
  return `${this.v4SessionDir(sessionId)}/chunks`;
};

V4Telemetry.prototype.v4BundlePath = function (sessionId) {
  return `${this.v4SessionDir(sessionId)}/final-bundle.pkm4.gz`;
};

V4Telemetry.prototype.v4LocalForensicArchivePath = function (sessionId) {
  return `${this.v4SessionDir(sessionId)}/forensic-archive.pkm4pack`;
};

V4Telemetry.prototype.v4LocalStorageManifestPath = function (sessionId) {
  return `${this.v4SessionDir(sessionId)}/local-storage.json`;
};

V4Telemetry.prototype.v4MetadataDir = function () {
  return `${this.v4TransportRoot()}/_metadata`;
};

V4Telemetry.prototype.v4EnsureDir = async function (relativePath) {
  await V4_fs.promises.mkdir(this.v4FullPath(relativePath), { recursive: true });
};

V4Telemetry.prototype.v4AtomicWriteJson = async function (relativePath, value) {
  const full = this.v4FullPath(relativePath);
  await V4_fs.promises.mkdir(V4_path.dirname(full), { recursive: true });
  const temp = `${full}.${process.pid}.${Date.now()}.tmp`;
  await V4_fs.promises.writeFile(temp, JSON.stringify(value), 'utf8');
  await V4_fs.promises.rename(temp, full);
};

V4Telemetry.prototype.v4DefaultState = function (sessionId, participantId = this.settings.participantId) {
  return {
    schema_version: V4_STATE_SCHEMA,
    transport_version: V4_TRANSPORT_VERSION,
    participant_id: participantId,
    session_id: sessionId,
    status: 'open',
    session_closed: false,
    next_chunk_id: 1,
    chunks: [],
    bundle: null,
    metadata: null,
    attempt_count: 0,
    failure_count: 0,
    next_retry_at_ms: 0,
    blocked_reason: null,
    last_attempt_utc: null,
    uploaded_at_utc: null,
    last_error: null,
  };
};

V4Telemetry.prototype.v4ReadState = async function (sessionId, participantId = this.settings.participantId) {
  const full = this.v4FullPath(this.v4StatePath(sessionId));
  const defaults=this.v4DefaultState(sessionId,participantId);
  const state=await TelemetryStateStore.read(full,defaults,this.app.appId);
  if(state!==null)return state;
  try {return JSON.parse(await V4_fs.promises.readFile(full,'utf8'));}
  catch(error){if(error?.code!=='ENOENT')throw error;return defaults;}
};

V4Telemetry.prototype.v4WriteState = async function (state) {
  state.updated_at_utc = new Date().toISOString();
  const full=this.v4FullPath(this.v4StatePath(state.session_id));
  if(await TelemetryStateStore.write(full,state,this.app.appId))return;
  await this.v4AtomicWriteJson(this.v4StatePath(state.session_id), state);
};

V4Telemetry.prototype.v4WithSpoolLock = function (task) {
  this.v4SpoolChain ||= Promise.resolve();
  const run = this.v4SpoolChain.catch(() => {}).then(task);
  this.v4SpoolChain = run.catch(() => {});
  return run;
};

V4Telemetry.prototype.v4InitializeSession = async function (sessionId, participantId) {
  await this.v4EnsureDir(this.v4SessionDir(sessionId));
  await this.v4EnsureDir(this.v4RawDir(sessionId));
  await this.v4EnsureDir(this.v4ChunkDir(sessionId));
  const state = await this.v4ReadState(sessionId, participantId);
  if (!state.created_at_utc) state.created_at_utc = new Date().toISOString();
  state.participant_id ||= participantId;
  state.session_id = sessionId;
  await this.v4WriteState(state);
  return state;
};

V4Telemetry.prototype.createLiveUploadState = function (sessionId, participantId) {
  // Only tiny identifiers live in RAM. The actual queue is always disk-backed.
  return { sessionId, participantId };
};

V4Telemetry.prototype.v4StageForensicContent = async function (content) {
  if (!content || !this.sessionId || !this.settings.uploadEnabled) return;
  const sessionId = this.sessionId;
  const participantId = this.settings.participantId;
  const bytes = Buffer.byteLength(content, 'utf8');
  await this.v4WithSpoolLock(async () => {
    await this.v4InitializeSession(sessionId, participantId);
    const pendingFull = this.v4FullPath(this.v4PendingPath(sessionId));
    await V4_fs.promises.appendFile(pendingFull, content, 'utf8');
    if (!(this.v4PendingBytes > 0)) this.v4PendingSinceMs = Date.now();
    this.v4PendingBytes = (this.v4PendingBytes ?? 0) + bytes;
  });
  if ((this.v4PendingBytes ?? 0) >= Math.max(64 * 1024, Number(this.settings.uploadChunkTargetBytes) || V4_CHUNK_TARGET_BYTES)) {
    void this.v4SealPending(sessionId, participantId, 'size');
  }
};

V4Telemetry.prototype.stageLiveForensicUpload = function (content) {
  // Compatibility shim. v4 flush awaits v4StageForensicContent directly.
  void this.v4StageForensicContent(content).catch((error) => {
    console.error('[Telemetry v4] Failed to stage forensic content.', error);
  });
};


V4Telemetry.prototype.v4RejectCodecWorkerPending = function (error) {
  const pending = this.v4CodecWorkerPending;
  this.v4CodecWorkerPending = new Map();
  if (!pending) return;
  for (const item of pending.values()) item.reject(error);
};

V4Telemetry.prototype.v4EnsureCodecWorker = async function () {
  if (this.v4CodecWorker) return this.v4CodecWorker;
  const pluginDir = this.v4FullPath(`${this.app.vault.configDir}/plugins/${this.manifest.id}`);
  const workerPath = V4_path.join(pluginDir, 'telemetry-v4-worker.js');
  let worker;
  try {
    await V4_fs.promises.access(workerPath);
    worker = new V4Worker(workerPath);
    this.v4CodecWorkerMode = 'file';
  } catch (fileError) {
    if (!V4_INLINE_WORKER_SOURCE) throw fileError;
    worker = new V4Worker(V4_INLINE_WORKER_SOURCE, { eval: true });
    this.v4CodecWorkerMode = 'inline';
  }
  this.v4CodecWorkerPending ||= new Map();
  worker.on('message', (message) => {
    const item = this.v4CodecWorkerPending?.get(message?.id);
    if (!item) return;
    this.v4CodecWorkerPending.delete(message.id);
    if (!message?.ok) {
      const error = new Error(message?.error?.message || 'Telemetry v4 worker failed.');
      if (message?.error?.stack) error.stack = message.error.stack;
      item.reject(error);
      return;
    }
    item.resolve({
      ...message,
      compressed: message.compressed != null ? Buffer.from(message.compressed) : null,
      rawBytes: Number(message.rawBytes) || 0,
      eventCount: Number(message.eventCount) || 0,
      firstQ: message.firstQ ?? null,
      lastQ: message.lastQ ?? null,
      offThread: true,
    });
  });
  const reset = (error) => {
    if (this.v4CodecWorker === worker) this.v4CodecWorker = null;
    this.v4RejectCodecWorkerPending(error instanceof Error ? error : new Error(String(error)));
  };
  worker.on('error', reset);
  worker.on('exit', (code) => {
    if (code !== 0) reset(new Error(`Telemetry v4 worker exited with code ${code}.`));
    else if (this.v4CodecWorker === worker) this.v4CodecWorker = null;
  });
  this.v4CodecWorker = worker;
  return worker;
};

V4Telemetry.prototype.v4EncodeForensicPiece = async function (rawText, identity) {
  const rawBytes = Buffer.byteLength(rawText, 'utf8');
  try {
    const worker = await this.v4EnsureCodecWorker();
    const id = (this.v4CodecWorkerSeq = (Number(this.v4CodecWorkerSeq) || 0) + 1);
    return await new Promise((resolve, reject) => {
      this.v4CodecWorkerPending.set(id, { resolve, reject });
      worker.postMessage({ type: 'encode-forensic', id, rawText, identity });
    });
  } catch (workerError) {
    // Worker failures must never lose data. The durable raw sealing file remains
    // until this function succeeds. Synchronous fallback is only a compatibility
    // path for unusual desktop runtimes where worker_threads is unavailable.
    const records = v4ParseJsonl(rawText);
    const binary = v4cEncodeRecordSet(records, 'event', { identity, rawBytes });
    const compressed = await v4Gzip(binary);
    return {
      compressed,
      rawBytes,
      eventCount: records.length,
      firstQ: records[0]?.q ?? null,
      lastQ: records[records.length - 1]?.q ?? null,
      offThread: false,
      workerError: v4Error(workerError),
    };
  }
};

V4Telemetry.prototype.v4EncodeBundleInWorker = async function ({ participantId, sessionId, environmentRef, researchSchemaVersion, paths, summary, session, expectedEventCounts }) {
  const worker = await this.v4EnsureCodecWorker();
  const id = (this.v4CodecWorkerSeq = (Number(this.v4CodecWorkerSeq) || 0) + 1);
  return await new Promise((resolve, reject) => {
    this.v4CodecWorkerPending.set(id, { resolve, reject });
    worker.postMessage({
      type: 'encode-bundle', id, participantId, sessionId, environmentRef,
      researchSchemaVersion, paths, summary, session, expectedEventCounts,
    });
  });
};

V4Telemetry.prototype.v4EncodeAndStoreRaw = async function (sessionId, participantId, rawText, requestedChunkId = null) {
  if (!rawText?.trim()) return [];
  const targetBytes = Math.max(64 * 1024, Number(this.settings.uploadChunkTargetBytes) || V4_CHUNK_TARGET_BYTES);
  const pieces = v4SplitJsonlByBytes(rawText, targetBytes);
  const created = [];

  for (const piece of pieces) {
    const state = await this.v4ReadState(sessionId, participantId);
    let numericId;
    if (requestedChunkId != null && pieces.length === 1) numericId = Number(requestedChunkId);
    else numericId = Number(state.next_chunk_id) || 1;
    const chunkId = String(numericId).padStart(8, '0');
    state.next_chunk_id = Math.max(Number(state.next_chunk_id) || 1, numericId + 1);

    // v4: binary record set before gzip. Heavy dictionary construction and
    // gzip run in telemetry-v4-worker.js, off the Obsidian UI thread.
    const encoded = await this.v4EncodeForensicPiece(piece, `${participantId}\0${sessionId}\0${chunkId}`);
    const compressed = encoded.compressed;
    const sha256 = v4Sha256Buffer(compressed);
    const relative = `${this.v4ChunkDir(sessionId)}/${chunkId}.pkt4.gz`;
    const full = this.v4FullPath(relative);
    await V4_fs.promises.mkdir(V4_path.dirname(full), { recursive: true });
    const temp = `${full}.${Date.now()}.tmp`;
    await V4_fs.promises.writeFile(temp, compressed);
    await V4_fs.promises.rename(temp, full);

    const existing = (state.chunks ?? []).find((item) => item.id === chunkId);
    const metadata = {
      id: chunkId,
      file: V4_path.basename(relative),
      sha256,
      bytes: compressed.length,
      raw_bytes: encoded.rawBytes,
      event_count: encoded.eventCount,
      first_q: encoded.firstQ,
      last_q: encoded.lastQ,
      acked: existing?.acked === true,
      codec: 'pkm-v4-bin1',
    };
    state.chunks = (state.chunks ?? []).filter((item) => item.id !== chunkId);
    state.chunks.push(metadata);
    state.chunks.sort((a, b) => Number(a.id) - Number(b.id));
    await this.v4WriteState(state);
    created.push(metadata);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  return created;
};

V4Telemetry.prototype.v4SealPending = function (sessionId, participantId, _reason = 'interval') {
  this.v4SealPromise ||= Promise.resolve();
  const task = this.v4SealPromise.catch(() => {}).then(async () => {
    let rawFull = null;
    let rawText = '';
    await this.v4WithSpoolLock(async () => {
      await this.v4InitializeSession(sessionId, participantId);
      const pendingFull = this.v4FullPath(this.v4PendingPath(sessionId));
      try {
        const stat = await V4_fs.promises.stat(pendingFull);
        if (!stat.size) return;
      } catch (error) {
        if (error?.code === 'ENOENT') return;
        throw error;
      }
      const rawName = `sealing-${Date.now()}-${V4_crypto.randomBytes(3).toString('hex')}.jsonl`;
      rawFull = this.v4FullPath(`${this.v4RawDir(sessionId)}/${rawName}`);
      await V4_fs.promises.rename(pendingFull, rawFull);
      this.v4PendingBytes = 0;
      this.v4PendingSinceMs = null;
    });
    if (!rawFull) return [];
    try {
      rawText = await V4_fs.promises.readFile(rawFull, 'utf8');
      const created = await this.v4EncodeAndStoreRaw(sessionId, participantId, rawText);
      await V4_fs.promises.unlink(rawFull).catch(() => {});
      if (created.length) this.v4KickTransportWorker();
      return created;
    } catch (error) {
      // Keep the raw sealing file. Startup recovery will retry compression.
      console.error('[Telemetry v4] Failed to seal forensic spool; durable raw file retained.', error);
      throw error;
    }
  });
  this.v4SealPromise = task;
  return task;
};

V4Telemetry.prototype.queueLiveForensicChunk = function (state, reason = 'interval') {
  if (!state?.sessionId) return Promise.resolve();
  return this.v4SealPending(state.sessionId, state.participantId, reason);
};

V4Telemetry.prototype.v4RecoverRawFiles = async function (sessionId, participantId) {
  await this.v4InitializeSession(sessionId, participantId);
  const rawDir = this.v4FullPath(this.v4RawDir(sessionId));
  let names = [];
  try { names = await V4_fs.promises.readdir(rawDir); } catch (_error) { names = []; }
  for (const name of names.filter((item) => item.endsWith('.jsonl')).sort()) {
    const full = V4_path.join(rawDir, name);
    const rawText = await V4_fs.promises.readFile(full, 'utf8');
    await this.v4EncodeAndStoreRaw(sessionId, participantId, rawText);
    await V4_fs.promises.unlink(full).catch(() => {});
  }
};

V4Telemetry.prototype.v4RecoverChunkMetadata = async function (sessionId, participantId) {
  const state = await this.v4ReadState(sessionId, participantId);
  const known = new Map((state.chunks ?? []).map((item) => [item.id, item]));
  const dir = this.v4FullPath(this.v4ChunkDir(sessionId));
  let names = [];
  try { names = await V4_fs.promises.readdir(dir); } catch (_error) { names = []; }
  let changed = false;
  for (const name of names.filter((item) => /^\d{8}\.pkt4\.gz$/.test(item)).sort()) {
    const id = name.slice(0, 8);
    if (known.has(id)) continue;
    const compressed = await V4_fs.promises.readFile(V4_path.join(dir, name));
    const binary = await v4Gunzip(compressed);
    let inspected;
    try {
      inspected = v4cInspectRecordSet(binary, { identity: `${participantId}\0${sessionId}\0${id}` });
    } catch (_error) { continue; }
    const meta = {
      id,
      file: name,
      sha256: v4Sha256Buffer(compressed),
      bytes: compressed.length,
      raw_bytes: inspected.rawBytes,
      event_count: inspected.eventCount,
      first_q: inspected.firstQ,
      last_q: inspected.lastQ,
      acked: false,
      codec: 'pkm-v4-bin1',
    };
    state.chunks.push(meta);
    state.next_chunk_id = Math.max(Number(state.next_chunk_id) || 1, Number(id) + 1);
    changed = true;
  }
  if (changed) {
    state.chunks.sort((a, b) => Number(a.id) - Number(b.id));
    await this.v4WriteState(state);
  }
  return state;
};

V4Telemetry.prototype.v4MaxStagedQ = async function (sessionId, participantId) {
  let state = await this.v4RecoverChunkMetadata(sessionId, participantId);
  let maxQ = 0;
  for (const chunk of state.chunks ?? []) maxQ = Math.max(maxQ, Number(chunk.last_q) || 0);
  const pendingFull = this.v4FullPath(this.v4PendingPath(sessionId));
  try {
    const text = await V4_fs.promises.readFile(pendingFull, 'utf8');
    for (const line of text.trim().split(/\r?\n/)) {
      if (!line) continue;
      const record = JSON.parse(line);
      maxQ = Math.max(maxQ, Number(record.q) || 0);
    }
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
  return maxQ;
};

V4Telemetry.prototype.v4RecoverFromCanonicalForensic = async function (sessionId, participantId) {
  const maxStagedQ = await this.v4MaxStagedQ(sessionId, participantId);
  const adapter = this.v4Adapter();
  const plainRelative = this.streamPath('forensic', sessionId);
  const gzipRelative = `${plainRelative}.gz`;
  let full = null;
  let source = null;
  if (await adapter.exists(plainRelative)) {
    full = this.v4FullPath(plainRelative);
    source = V4_fs.createReadStream(full, { encoding: 'utf8' });
  } else if (await adapter.exists(gzipRelative)) {
    full = this.v4FullPath(gzipRelative);
    source = V4_fs.createReadStream(full).pipe(V4_zlib.createGunzip()).setEncoding('utf8');
  } else {
    return 0;
  }
  const rl = V4_readline.createInterface({ input: source, crlfDelay: Infinity });
  let recovered = '';
  let recoveredBytes = 0;
  let recoveredRecords = 0;
  for await (const line of rl) {
    if (!line.trim()) continue;
    let record;
    try { record = JSON.parse(line); } catch (_error) { continue; }
    if ((Number(record.q) || 0) <= maxStagedQ) continue;
    const out = `${line}\n`;
    recovered += out;
    recoveredBytes += Buffer.byteLength(out, 'utf8');
    recoveredRecords += 1;
    if (recoveredBytes >= V4_CHUNK_TARGET_BYTES) {
      await this.v4WithSpoolLock(async () => {
        await V4_fs.promises.appendFile(this.v4FullPath(this.v4PendingPath(sessionId)), recovered, 'utf8');
      });
      recovered = '';
      recoveredBytes = 0;
    }
  }
  if (recovered) {
    await this.v4WithSpoolLock(async () => {
      await V4_fs.promises.appendFile(this.v4FullPath(this.v4PendingPath(sessionId)), recovered, 'utf8');
    });
  }
  return recoveredRecords;
};

V4Telemetry.prototype.v4RecoverSession = async function (sessionId, participantId) {
  await this.v4InitializeSession(sessionId, participantId);
  // Never race startup/retry recovery with a compression already in flight.
  if (this.v4SealPromise) await this.v4SealPromise.catch(() => {});
  await this.v4RecoverRawFiles(sessionId, participantId);
  const state = await this.v4ReadState(sessionId, participantId);
  // Canonical-gap recovery is only needed for a closed/crashed session. Doing it
  // against the currently active session could race a fresh flush and duplicate q's.
  const isCurrentOpenSession = this.isLogging && this.sessionId === sessionId && !state.session_closed;
  if (!isCurrentOpenSession) {
    await this.v4RecoverFromCanonicalForensic(sessionId, participantId);
    await this.v4SealPending(sessionId, participantId, 'recovery');
  }
  return await this.v4ReadState(sessionId, participantId);
};

V4Telemetry.prototype.v4ReadJsonIfExists = async function (relativePath) {
  const adapter = this.v4Adapter();
  if (!(await adapter.exists(relativePath))) return null;
  return JSON.parse(await V4_fs.promises.readFile(this.v4FullPath(relativePath), 'utf8'));
};

V4Telemetry.prototype.v4ReadJsonlIfExists = async function (relativePath) {
  const adapter = this.v4Adapter();
  if (!(await adapter.exists(relativePath))) return [];
  return v4ParseJsonl(await V4_fs.promises.readFile(this.v4FullPath(relativePath), 'utf8'));
};

V4Telemetry.prototype.v4RecoverInterruptedSession = async function (sessionId, state) {
  if (state.session_closed) return state;
  if (this.isLogging && this.sessionId === sessionId) return state;

  const session = await this.v4ReadJsonIfExists(this.sessionPath(sessionId));
  if (!session) return state;
  if (session.status === 'completed' || session.status === 'interrupted') {
    state.session_closed = true;
    state.status = state.status === 'uploaded' ? 'uploaded' : 'pending';
    state.next_retry_at_ms = 0;
    await this.v4WriteState(state);
    return state;
  }

  const streamNames = ['forensic', 'research', 'episodes', 'checkpoints', 'errors'];
  const recordsByStream = {};
  let maxT = 0;
  for (const stream of streamNames) {
    const relative = this.streamPath(stream, sessionId);
    let records = [];
    try {
      records = await this.v4ReadJsonlIfExists(relative);
    } catch (_error) {
      records = [];
    }
    recordsByStream[stream] = records;
    for (const record of records) {
      if (record.t != null) maxT = Math.max(maxT, Number(record.t) || 0);
      if (record.t1 != null) maxT = Math.max(maxT, Number(record.t1) || 0);
    }
  }

  const eventCounts = {};
  for (const stream of streamNames) eventCounts[stream] = v4CountByEvent(recordsByStream[stream]);
  const startedMs = Date.parse(session.started_at_utc || '') || Date.now();
  const endedUtc = new Date(startedMs + maxT).toISOString();
  const reason = 'unclean_shutdown_recovery';
  const recoveredSession = {
    ...session,
    status: 'interrupted',
    ended_at_utc: endedUtc,
    duration_ms: maxT,
    reason,
    event_counts: eventCounts,
    recovered_after_unclean_shutdown: true,
  };
  await this.v4AtomicWriteJson(this.sessionPath(sessionId), recoveredSession);

  const existingSummary = await this.v4ReadJsonIfExists(this.summaryPath(sessionId));
  if (!existingSummary) {
    const summary = {
      schema_version: session.schema_version ?? '2.0.0',
      participant_id: state.participant_id,
      session_id: sessionId,
      start_utc: session.started_at_utc ?? null,
      end_utc: endedUtc,
      duration_ms: maxT,
      reason,
      event_counts: eventCounts,
      metrics: {
        recovered_after_unclean_shutdown: true,
        active_ms: null,
        idle_ms: null,
        window_blur_ms: null,
        inserted_chars: null,
        deleted_chars: null,
        edit_operations: null,
        notes_opened: null,
        unique_notes_opened: null,
        links_added: null,
        links_removed: null,
        files_created: null,
        files_deleted: null,
        files_renamed_or_moved: null,
        active_ratio: null,
      },
      graph_start: null,
      graph_end: null,
      graph_change: null,
      file_dictionary: session.file_dictionary ?? {},
    };
    await this.v4AtomicWriteJson(this.summaryPath(sessionId), summary);
  }

  await this.writeUploadStatus(sessionId, {
    participant_id: state.participant_id,
    server_url: this.settings.uploadServerUrl,
    status: 'pending',
    last_attempt_utc: null,
    last_error: null,
  }).catch(() => {});
  state.session_closed = true;
  state.status = 'pending';
  state.next_retry_at_ms = 0;
  state.recovered_after_unclean_shutdown = true;
  await this.v4WriteState(state);
  return state;
};

V4Telemetry.prototype.v4PrepareMetadata = async function (environment) {
  const raw = Buffer.from(JSON.stringify(environment ?? {}), 'utf8');
  const id = v4Sha256Buffer(raw);
  const relative = `${this.v4MetadataDir()}/${id}.json.gz`;
  const full = this.v4FullPath(relative);
  try {
    await V4_fs.promises.access(full);
  } catch (_error) {
    await V4_fs.promises.mkdir(V4_path.dirname(full), { recursive: true });
    const compressed = await v4Gzip(raw);
    const temp = `${full}.${Date.now()}.tmp`;
    await V4_fs.promises.writeFile(temp, compressed);
    await V4_fs.promises.rename(temp, full);
  }
  const stat = await V4_fs.promises.stat(full);
  const compressed = await V4_fs.promises.readFile(full);
  return { id, relative, bytes: stat.size, sha256: v4Sha256Buffer(compressed) };
};

V4Telemetry.prototype.v4BuildFinalBundle = async function (sessionId, participantId) {
  const bundleRelative = this.v4BundlePath(sessionId);
  const bundleFull = this.v4FullPath(bundleRelative);
  const existingState = await this.v4ReadState(sessionId, participantId);
  if (existingState.bundle?.sha256) {
    try {
      const bytes = await V4_fs.promises.readFile(bundleFull);
      if (v4Sha256Buffer(bytes) === existingState.bundle.sha256) return existingState;
    } catch (_error) { /* rebuild */ }
  }

  const summary = await this.v4ReadJsonIfExists(this.summaryPath(sessionId));
  const session = await this.v4ReadJsonIfExists(this.sessionPath(sessionId));
  if (!summary || !session) throw new Error(`Session ${sessionId} is not finalized locally yet.`);
  // Existing generic summary payload supports an additive metadata-only quality claim.
  // Never rebuild an already hash-identified bundle merely to add this optional claim.
  try {
    const claim=await this.rQualityClaim?.(sessionId);
    if(claim)summary.session_quality_claim=claim;
  } catch(error) {
    console.error('[Learning Coach] Quality claim unavailable; original upload remains compatible.',error);
  }

  const environment = session.environment ?? {};
  const metadata = await this.v4PrepareMetadata(environment);
  const sessionTransport = { ...session };
  delete sessionTransport.environment;
  sessionTransport.environment_ref = metadata.id;
  const expectedEventCounts = session.event_counts ?? summary.event_counts ?? null;

  const adapter = this.v4Adapter();
  const toFullIfExists = async (relative) => (await adapter.exists(relative)) ? this.v4FullPath(relative) : null;
  const paths = {
    research: await toFullIfExists(this.streamPath('research', sessionId)),
    episodes: await toFullIfExists(this.streamPath('episodes', sessionId)),
    checkpoints: await toFullIfExists(this.streamPath('checkpoints', sessionId)),
    errors: await toFullIfExists(this.streamPath('errors', sessionId)),
  };

  // All semantic JSONL parsing, dictionary construction, binary serialization and
  // gzip happen in the codec worker. The UI thread only performs small state/file IO.
  let encoded;
  try {
    encoded = await this.v4EncodeBundleInWorker({
      participantId, sessionId, environmentRef: metadata.id,
      researchSchemaVersion: session.schema_version ?? '2.0.0',
      paths, summary, session: sessionTransport, expectedEventCounts,
    });
  } catch (workerError) {
    // Rare compatibility fallback. The durable canonical files remain untouched.
    const research = await this.v4ReadJsonlIfExists(this.streamPath('research', sessionId));
    const episodes = await this.v4ReadJsonlIfExists(this.streamPath('episodes', sessionId));
    const checkpoints = await this.v4ReadJsonlIfExists(this.streamPath('checkpoints', sessionId));
    const errors = await this.v4ReadJsonlIfExists(this.streamPath('errors', sessionId));
    const binary = v4cEncodeBundle({
      participantId, sessionId, environmentRef: metadata.id,
      researchSchemaVersion: session.schema_version ?? '2.0.0',
      streams: { research, episodes, checkpoints, errors }, summary,
      session: sessionTransport, expectedEventCounts,
    });
    const binaryCompressed = await v4Gzip(binary);
    const jsonBundle = {
      f: 'pkm-t4-bundle-json', v: 1,
      participant_id: participantId, session_id: sessionId,
      research_schema_version: session.schema_version ?? '2.0.0',
      environment_ref: metadata.id,
      streams: {
        research: v4CompactRecords(research, 'event'),
        episodes: v4CompactRecords(episodes, 'episode'),
        checkpoints: v4CompactRecords(checkpoints, 'event'),
        errors: v4CompactRecords(errors, 'event'),
      },
      summary, session: sessionTransport, expected_event_counts: expectedEventCounts,
    };
    const jsonCompressed = await v4Gzip(Buffer.from(JSON.stringify(jsonBundle), 'utf8'));
    encoded = binaryCompressed.length < jsonCompressed.length
      ? { compressed: binaryCompressed, codec: 'pkm-v4-bundle-bin1', offThread: false, workerError: v4Error(workerError) }
      : { compressed: jsonCompressed, codec: 'pkm-v4-bundle-json1', offThread: false, workerError: v4Error(workerError) };
  }

  const compressed = encoded.compressed;
  if (!Buffer.isBuffer(compressed) || !compressed.length) throw new Error('Telemetry v4 bundle encoder returned an empty payload.');
  const bundleCodec = encoded.codec || 'pkm-v4-bundle-bin1';
  const sha256 = v4Sha256Buffer(compressed);
  await V4_fs.promises.mkdir(V4_path.dirname(bundleFull), { recursive: true });
  const temp = `${bundleFull}.${Date.now()}.tmp`;
  await V4_fs.promises.writeFile(temp, compressed);
  await V4_fs.promises.rename(temp, bundleFull);

  const state = await this.v4ReadState(sessionId, participantId);
  state.bundle = {
    file: V4_path.basename(bundleRelative), sha256, bytes: compressed.length,
    acked: false, codec: bundleCodec, encoded_off_thread: encoded.offThread !== false,
  };
  state.metadata = {
    id: metadata.id, file: V4_path.basename(metadata.relative),
    sha256: metadata.sha256, bytes: metadata.bytes, acked: false,
  };
  await this.v4WriteState(state);
  return state;
};

V4Telemetry.prototype.v4NormalizeUrl = function (pathname) {
  const base = this.normalizeUploadUrl();
  base.pathname = pathname;
  base.search = '';
  return base;
};

V4Telemetry.prototype.v4GetAgent = function (url) {
  if (url.protocol === 'https:') {
    this.v4HttpsAgent ||= new V4_https.Agent({ keepAlive: true, maxSockets: 2, maxFreeSockets: 1 });
    return this.v4HttpsAgent;
  }
  this.v4HttpAgent ||= new V4_http.Agent({ keepAlive: true, maxSockets: 2, maxFreeSockets: 1 });
  return this.v4HttpAgent;
};

V4Telemetry.prototype.v4Request = async function (url, { method = 'POST', headers = {}, body = null } = {}) {
  if (this.unloaded) throw new Error('Telemetry is unloading.');
  const token = await this.ensureUploadCredential();
  if (this.unloaded) throw new Error('Telemetry is unloading.');
  const transport = url.protocol === 'https:' ? V4_https : V4_http;
  const bodyBuffer = body == null ? null : Buffer.isBuffer(body) ? body : Buffer.from(body);
  const started = Date.now();
  return await new Promise((resolve, reject) => {
    const request = transport.request(url, {
      method, agent: this.v4GetAgent(url),
      headers: {
        Authorization: `Bearer ${token}`,
        'User-Agent': `School-Research-Recorder/${this.manifest.version}`,
        ...(bodyBuffer ? { 'Content-Length': String(bodyBuffer.length) } : {}), ...headers,
      },
    }, (response) => {
      const chunks = []; let total = 0; let oversized = false;
      response.on('data', (chunk) => {
        total += chunk.length;
        if (total > V4_MAX_RESPONSE_BYTES) { oversized = true; request.destroy(v4ProtocolError('Server response exceeds safe size.')); }
        else chunks.push(chunk);
      });
      response.on('end', () => {
        if (oversized) return;
        const responseBody = Buffer.concat(chunks).toString('utf8');
        let parsed = null;
        try { parsed = responseBody ? JSON.parse(responseBody) : null; } catch (_error) { parsed = null; }
        const result = { status: response.statusCode ?? 0, body: responseBody, json: parsed, headers: response.headers, durationMs: Date.now() - started };
        if (result.status >= 200 && result.status < 300) resolve(result);
        else {
          const error = new Error(`Telemetry HTTP ${result.status}: ${responseBody.slice(0, 1200)}`);
          error.httpStatus = result.status; error.response = result;
          error.retryAfterMs = v4RetryAfterMs(response.headers['retry-after']);
          reject(error);
        }
      });
      response.on('error', reject);
    });
    this.activeUploadRequests?.add(request);
    request.on('close', () => this.activeUploadRequests?.delete(request));
    request.on('error', reject);
    const profile = v4NetworkProfile(this);
    const sizeMs = bodyBuffer && profile.throughputBps ? Math.ceil(bodyBuffer.length / Math.max(1024, profile.throughputBps) * 2500) : 0;
    const timeout = Math.min(10 * 60 * 1000, Math.max(15000, (Number(this.settings.uploadTimeoutSeconds) || 120) * 1000, sizeMs));
    request.setTimeout(timeout, () => request.destroy(new Error('Telemetry request timed out.')));
    request.end(bodyBuffer ?? undefined);
  });
};

V4Telemetry.prototype.v4RequestWithCredentialRetry = async function (url, options) {
  if (this.unloaded) throw new Error('Telemetry is unloading.');
  try {
    return await this.v4Request(url, options);
  } catch (error) {
    if (error?.httpStatus !== 401) throw error;
    await this.resetUploadCredential();
    await this.ensureUploadCredential();
    return await this.v4Request(url, options);
  }
};

V4Telemetry.prototype.v4MetadataExistsRemotely = async function (state) {
  const url = this.v4NormalizeUrl('/v4/metadata/status');
  url.searchParams.set('participant_id', state.participant_id);
  url.searchParams.set('metadata_id', state.metadata.id);
  try {
    const response = await this.v4RequestWithCredentialRetry(url, { method: 'GET' });
    if (response.json?.ok !== true || response.json?.participant_id !== state.participant_id || response.json?.metadata_id !== state.metadata.id || response.json?.stored !== true) {
      throw v4ProtocolError('Invalid metadata status receipt.');
    }
    return true;
  } catch (error) {
    if (error.httpStatus === 404) return false;
    // Server-first rollout: older servers have no metadata/status endpoint.
    // Never trust the local metadata cache; upload idempotently instead.
    if (error.httpStatus === 405) return false;
    throw error;
  }
};

V4Telemetry.prototype.v4UploadMetadata = async function (state) {
  if (!state.metadata?.id) return state;
  if (state.metadata.acked && state.metadata.verified_app_instance === this.appInstanceId) return state;
  if (await this.v4MetadataExistsRemotely(state)) {
    state.metadata.acked = true;
    state.metadata.verified_app_instance = this.appInstanceId;
    await this.v4WriteState(state);
    return state;
  }
  state.metadata.acked = false;
  const relative = `${this.v4MetadataDir()}/${state.metadata.id}.json.gz`;
  const body = await V4_fs.promises.readFile(this.v4FullPath(relative));
  const hash = v4Sha256Buffer(body);
  if (hash !== state.metadata.sha256) throw v4ProtocolError('Local metadata checksum mismatch.');
  const response = await this.v4RequestWithCredentialRetry(this.v4NormalizeUrl('/v4/metadata'), {
    headers: { 'Content-Type': 'application/gzip', 'X-Participant-Id': state.participant_id, 'X-Metadata-Id': state.metadata.id, 'X-Content-SHA256': hash }, body,
  });
  if (response.json?.ok !== true || response.json?.metadata_id !== state.metadata.id) throw v4ProtocolError('Missing or invalid metadata acknowledgement.');
  state.metadata.acked = true;
  state.metadata.verified_app_instance = this.appInstanceId;
  this.settings.uploadMetadataIds = Array.from(new Set([...(this.settings.uploadMetadataIds ?? []), state.metadata.id])).slice(-16);
  await this.persistSettings();
  await this.v4WriteState(state);
  return state;
};

V4Telemetry.prototype.v4BuildChunkPackBuffer = function (state, descriptors, buffers) {
  // Shared encoder for network batches and the reversible local archive.
  // Never call this method recursively (the old shim prevented compaction).
  if (!Array.isArray(descriptors) || !Array.isArray(buffers) || descriptors.length !== buffers.length || !descriptors.length || descriptors.length > 64) {
    throw new Error('Invalid chunk pack descriptor/buffer count.');
  }
  const writer = new V4CWriter();
  writer.bytes(V4C_PACK_MAGIC);
  writer.uvar(V4C_CODEC_VERSION);
  writer.bytes(v4cIdentityDigest(`${state.participant_id}\0${state.session_id}\0pack`));
  writer.uvar(descriptors.length);
  for (let i = 0; i < descriptors.length; i++) {
    const meta = descriptors[i], body = buffers[i];
    if (!Buffer.isBuffer(body) || meta.sha256 !== v4Sha256Buffer(body) || Number(meta.size) !== body.length) throw new Error(`Invalid local chunk ${meta.id}.`);
    writer.uvar(Number(meta.id));
    writer.bytes(Buffer.from(meta.sha256,'hex'));
    writer.uvar(meta.size);
    writer.uvar(Math.max(0,Number(meta.raw_bytes)||0));
    writer.uvar(Math.max(0,Number(meta.event_count)||0));
    writer.uvar(Math.max(0,Number(meta.first_q)||0));
    writer.uvar(Math.max(0,Number(meta.last_q)||0));
  }
  for (const body of buffers) writer.bytes(body);
  return writer.finish();
};

V4Telemetry.prototype.v4BuildChunkPack = async function (state, chunkMetas) {
  const descriptors = [];
  const buffers = [];
  for (const meta of chunkMetas) {
    const body = await V4_fs.promises.readFile(this.v4FullPath(`${this.v4ChunkDir(state.session_id)}/${meta.file}`));
    const sha256 = v4Sha256Buffer(body);
    if (sha256 !== meta.sha256) throw new Error(`Local chunk checksum mismatch for ${meta.id}.`);
    descriptors.push({ ...meta, sha256, size: body.length });
    buffers.push(body);
  }
  return this.v4BuildChunkPackBuffer(state, descriptors, buffers);
};

V4Telemetry.prototype.v4UploadChunkBatch = async function (state, chunkMetas) {
  if (!chunkMetas.length) return state;
  const pack = await this.v4BuildChunkPack(state, chunkMetas);
  const started = Date.now();
  let response;
  try {
    response = await this.v4RequestWithCredentialRetry(this.v4NormalizeUrl('/v4/upload/chunks'), {
      headers: { 'Content-Type': 'application/octet-stream', 'X-Participant-Id': state.participant_id, 'X-Session-Id': state.session_id, 'X-Content-SHA256': v4Sha256Buffer(pack) }, body: pack,
    });
  } catch (error) { v4ObserveFailure(this); state.reconciled_app_instance = null; throw error; }
  if (response.json?.ok !== true || response.json?.participant_id !== state.participant_id || response.json?.session_id !== state.session_id || !Array.isArray(response.json?.accepted) || !Array.isArray(response.json?.duplicates)) {
    throw v4ProtocolError('Invalid chunk acknowledgement: explicit receipt is required.');
  }
  const receiptIds = [...response.json.accepted, ...response.json.duplicates].map(String);
  const expected = new Map(chunkMetas.map(meta => [String(meta.id), meta.sha256]));
  if (new Set(receiptIds).size !== receiptIds.length || receiptIds.some(id => !expected.has(id))) throw v4ProtocolError('Server returned unknown or repeated chunk acknowledgement.');
  let receipts = response.json.receipts;
  if (!Array.isArray(receipts)) {
    // Older v4 server: verify hashes by reading the authenticated status endpoint.
    const remote = await this.v4GetServerStatus(state);
    receipts = remote.chunks || [];
  }
  const byId = new Map(receipts.map(item => [String(item.id), item]));
  for (const id of receiptIds) {
    if (byId.get(id)?.sha256 !== expected.get(id)) throw v4ProtocolError(`Chunk ${id} receipt checksum mismatch.`);
  }
  for (const chunk of state.chunks ?? []) if (receiptIds.includes(chunk.id)) chunk.acked = true;
  v4ObserveTransfer(this, pack.length, Date.now() - started);
  state.network_stats = { ...v4NetworkProfile(this), last_success_utc: new Date().toISOString() };
  await this.v4WriteState(state);
  if (receiptIds.length !== chunkMetas.length) throw new Error('Partial chunk acknowledgement: unresolved items retained for retry.');
  return state;
};

V4Telemetry.prototype.v4GetServerStatus = async function (state) {
  const url = this.v4NormalizeUrl('/v4/session/status');
  url.searchParams.set('participant_id', state.participant_id);
  url.searchParams.set('session_id', state.session_id);
  const response = await this.v4RequestWithCredentialRetry(url, { method: 'GET' });
  const remote = response.json;
  if (remote?.ok !== true || remote.participant_id !== state.participant_id || remote.session_id !== state.session_id || !Array.isArray(remote.chunks)) throw v4ProtocolError('Invalid server session status.');
  return remote;
};

V4Telemetry.prototype.v4ReconcileServer = async function (state) {
  if (state.reconciled_app_instance === this.appInstanceId) return state;
  try {
    const remote = await this.v4GetServerStatus(state);
    const received = new Map(remote.chunks.map(item => [String(item.id), item]));
    for (const chunk of state.chunks ?? []) {
      const item = received.get(chunk.id);
      if (item && item.sha256 !== chunk.sha256) throw v4ProtocolError(`Remote chunk ${chunk.id} has conflicting checksum.`, 409);
      if (item) chunk.acked = true;
      else chunk.acked = false;
    }
    if (remote.status === 'analysis_failed') {
      let reason = null;
      try { reason = JSON.parse(remote.analysis_error || 'null'); } catch (_error) { /* unknown failure */ }
      if (reason?.code === 'missing_metadata' && state.metadata) {
        state.metadata.acked = false;
        state.metadata.verified_app_instance = null;
      }
      if (['missing_chunks','missing_chunk_file'].includes(reason?.code)) {
        const missing = new Set([...(reason?.missing ?? []), ...(reason?.chunk_id ? [reason.chunk_id] : [])].map(String));
        for (const chunk of state.chunks ?? []) if (missing.has(chunk.id)) chunk.acked = false;
      }
      if (!['missing_metadata','missing_chunks','missing_chunk_file'].includes(reason?.code)) {
        const error = v4ProtocolError('Server analysis cannot complete: ' + (reason?.code || 'unknown'),
          ['analysis_exception'].includes(reason?.code) ? 503 : 422);
        throw error;
      }
      state.analysis_status = 'analysis_failed';
    }
    if (remote.status === 'completed') {
      if (!state.session_closed || !state.bundle?.sha256 || remote.bundle_sha256 !== state.bundle.sha256) throw v4ProtocolError('Remote completed bundle does not match local session.', 409);
      state.status = 'uploaded';
      state.uploaded_at_utc = remote.completed_at_utc ?? new Date().toISOString();
      state.bundle.acked = true;
      state.failure_count = 0; state.next_retry_at_ms = 0; state.last_error = null;
      await this.writeUploadStatus(state.session_id, { participant_id: state.participant_id, server_url: this.settings.uploadServerUrl, status: 'uploaded', attempt_count: state.attempt_count ?? 0, uploaded_at_utc: state.uploaded_at_utc, response_status: 200, response_body: JSON.stringify({mode:'transport-v4-reconciled'}), last_error: null }).catch(() => {});
      state = await this.v4CompactLocalStorageAfterUpload(state).catch(error => { console.error('[Telemetry v4] Compaction deferred:', error); return state; });
    }
    state.reconciled_app_instance = this.appInstanceId;
    await this.v4WriteState(state);
  } catch (error) {
    if (error?.httpStatus !== 404) throw error;
    // Server has never seen this session: no ACKs are valid.
    for (const chunk of state.chunks ?? []) chunk.acked = false;
    if (state.metadata) state.metadata.acked = false;
    state.reconciled_app_instance = this.appInstanceId;
    await this.v4WriteState(state);
  }
  return state;
};

V4Telemetry.prototype.v4UploadReadyChunks = async function (state) {
  const pending = (state.chunks ?? []).filter(item => !item.acked).sort((a,b) => Number(a.id)-Number(b.id));
  let index = 0;
  while (index < pending.length) {
    const batch = []; let total = 0;
    const target = v4NetworkProfile(this).targetBytes;
    while (index < pending.length && batch.length < V4_MAX_BATCH_CHUNKS) {
      const item = pending[index];
      if (batch.length && total + Number(item.bytes || 0) > target) break;
      batch.push(item); total += Number(item.bytes || 0); index++;
    }
    try { await this.v4UploadChunkBatch(state, batch); }
    catch (error) {
      if (error.httpStatus === 413 && batch.length > 1) {
        // The items are immutable and recoverable: split the request, not its chunks.
        for (const item of batch) await this.v4UploadChunkBatch(state, [item]);
      } else throw error;
    }
  }
  return state;
};

V4Telemetry.prototype.v4ReadCanonicalForensicText = async function (sessionId) {
  const adapter = this.v4Adapter();
  const plainRelative = this.streamPath('forensic', sessionId);
  const gzipRelative = `${plainRelative}.gz`;
  if (await adapter.exists(plainRelative)) return await V4_fs.promises.readFile(this.v4FullPath(plainRelative), 'utf8');
  if (await adapter.exists(gzipRelative)) {
    const compressed = await V4_fs.promises.readFile(this.v4FullPath(gzipRelative));
    return (await v4Gunzip(compressed)).toString('utf8');
  }
  return '';
};

V4Telemetry.prototype.v4BuildLocalForensicArchive = async function (state) {
  const archiveRelative = this.v4LocalForensicArchivePath(state.session_id);
  const archiveFull = this.v4FullPath(archiveRelative);
  if (state.local_storage?.forensic_archive?.sha256) {
    try {
      const existing = await V4_fs.promises.readFile(archiveFull);
      if (v4Sha256Buffer(existing) === state.local_storage.forensic_archive.sha256) return state.local_storage.forensic_archive;
    } catch (_error) { /* rebuild */ }
  }

  let descriptors = [];
  let buffers = [];
  let allPresent = Boolean((state.chunks ?? []).length);
  for (const meta of state.chunks ?? []) {
    try {
      const body = await V4_fs.promises.readFile(this.v4FullPath(`${this.v4ChunkDir(state.session_id)}/${meta.file}`));
      const sha256 = v4Sha256Buffer(body);
      if (sha256 !== meta.sha256) throw new Error(`Local chunk checksum mismatch for ${meta.id}.`);
      descriptors.push({ ...meta, sha256, size: body.length });
      buffers.push(body);
    } catch (_error) { allPresent = false; break; }
  }

  if (!allPresent) {
    descriptors = [];
    buffers = [];
    const rawText = await this.v4ReadCanonicalForensicText(state.session_id);
    if (!rawText.trim()) return null;
    const pieces = v4SplitJsonlByBytes(rawText, Math.max(64 * 1024, Number(this.settings.uploadChunkTargetBytes) || V4_CHUNK_TARGET_BYTES));
    let idx = 1;
    for (const piece of pieces) {
      const id = String(idx++).padStart(8, '0');
      const encoded = await this.v4EncodeForensicPiece(piece, `${state.participant_id}\0${state.session_id}\0${id}`);
      const body = encoded.compressed;
      const sha256 = v4Sha256Buffer(body);
      descriptors.push({
        id, sha256, size: body.length, raw_bytes: encoded.rawBytes,
        event_count: encoded.eventCount, first_q: encoded.firstQ, last_q: encoded.lastQ,
      });
      buffers.push(body);
    }
  }

  const pack = this.v4BuildChunkPackBuffer(state, descriptors, buffers);
  await V4_fs.promises.mkdir(V4_path.dirname(archiveFull), { recursive: true });
  const temp = `${archiveFull}.${Date.now()}.tmp`;
  await V4_fs.promises.writeFile(temp, pack);
  await V4_fs.promises.rename(temp, archiveFull);
  return {
    file: V4_path.basename(archiveRelative), sha256: v4Sha256Buffer(pack), bytes: pack.length,
    chunks: descriptors.length, event_count: descriptors.reduce((n, m) => n + (Number(m.event_count) || 0), 0),
    raw_bytes: descriptors.reduce((n, m) => n + (Number(m.raw_bytes) || 0), 0), codec: 'pkm-v4-pack1',
  };
};

V4Telemetry.prototype.v4CompactLocalStorageAfterUpload = async function (state) {
  if (!state || state.status !== 'uploaded' || !state.session_closed) return state;
  if (state.local_storage?.compacted) return state;

  const forensicArchive = await this.v4BuildLocalForensicArchive(state);
  if (!forensicArchive) return state; // keep canonical files if compact archive cannot be proven durable

  const removable = [
    this.streamPath('forensic', state.session_id), `${this.streamPath('forensic', state.session_id)}.gz`,
    this.streamPath('research', state.session_id), this.streamPath('episodes', state.session_id),
    this.streamPath('checkpoints', state.session_id), this.streamPath('errors', state.session_id),
  ];
  const removed = [];
  for (const relative of removable) {
    try {
      await V4_fs.promises.rm(this.v4FullPath(relative), { force: true });
      removed.push(V4_path.basename(relative));
    } catch (_error) { /* keep going; compact archive is already durable */ }
  }
  await V4_fs.promises.rm(this.v4FullPath(this.v4ChunkDir(state.session_id)), { recursive: true, force: true }).catch(() => {});
  await V4_fs.promises.rm(this.v4FullPath(this.v4RawDir(state.session_id)), { recursive: true, force: true }).catch(() => {});
  await V4_fs.promises.rm(this.v4FullPath(this.v4PendingPath(state.session_id)), { force: true }).catch(() => {});

  state.local_storage = {
    compacted: true, compacted_at_utc: new Date().toISOString(),
    forensic_archive: forensicArchive,
    final_bundle: state.bundle ? { file: state.bundle.file, sha256: state.bundle.sha256, bytes: state.bundle.bytes, codec: state.bundle.codec } : null,
    metadata_ref: state.metadata?.id ?? null,
    readable_retained: [V4_path.basename(this.summaryPath(state.session_id)), V4_path.basename(this.sessionPath(state.session_id)), V4_path.basename(this.uploadStatusPath(state.session_id))],
    canonical_removed: removed,
  };
  await this.v4WriteState(state);
  const manifestFull = this.v4FullPath(this.v4LocalStorageManifestPath(state.session_id));
  await V4_fs.promises.writeFile(manifestFull, `${JSON.stringify(state.local_storage, null, 2)}\n`, 'utf8');
  return state;
};

V4Telemetry.prototype.v4UploadBundleParts = async function (state, filename, totalBytes) {
  const hash = state.bundle.sha256;
  const total = Math.ceil(totalBytes / V4_BUNDLE_PART_BYTES);
  if (total > 256) throw v4ProtocolError('Bundle exceeds multipart transport size limit.');
  const url = this.v4NormalizeUrl('/v4/upload/bundle-parts/status');
  url.searchParams.set('participant_id', state.participant_id);
  url.searchParams.set('session_id', state.session_id);
  url.searchParams.set('bundle_sha256', hash);
  let known = new Map();
  try {
    const reply = await this.v4RequestWithCredentialRetry(url, { method: 'GET' });
    if (reply.json?.ok !== true || reply.json?.bundle_sha256 !== hash || reply.json?.participant_id !== state.participant_id || reply.json?.session_id !== state.session_id || !Array.isArray(reply.json.parts)) throw v4ProtocolError('Invalid bundle-part status.');
    if (reply.json.status === 'completed') {
      return {status: 200, json: {ok:true,status:'completed',participant_id:state.participant_id,session_id:state.session_id,bundle_sha256:hash,completed_at_utc:reply.json.completed_at_utc}};
    }
    known = new Map(reply.json.parts.map(part => [part.index, part.sha256]));
  } catch (error) { if (error.httpStatus !== 404) throw error; }
  const input = await V4_fs.promises.open(filename, 'r');
  try {
    for (let index = 0; index < total; index++) {
      if (this.unloaded) throw new Error('Telemetry is unloading.');
      const offset = index * V4_BUNDLE_PART_BYTES;
      const size = Math.min(V4_BUNDLE_PART_BYTES, totalBytes - offset);
      const part = Buffer.allocUnsafe(size);
      let got = 0;
      while (got < size) {
        const result = await input.read(part, got, size - got, offset + got);
        if (!result.bytesRead) throw v4ProtocolError('Local bundle truncated during transfer.');
        got += result.bytesRead;
      }
      const partHash = v4Sha256Buffer(part);
      if (known.has(index)) {
        if (known.get(index) !== partHash) throw v4ProtocolError(`Bundle part ${index} conflicts with server.`, 409);
        continue;
      }
      const started = Date.now();
      const response = await this.v4RequestWithCredentialRetry(this.v4NormalizeUrl('/v4/upload/bundle-part'), {
        headers: { 'Content-Type': 'application/octet-stream', 'X-Participant-Id': state.participant_id, 'X-Session-Id': state.session_id, 'X-Bundle-SHA256': hash, 'X-Part-SHA256': partHash, 'X-Part-Index': String(index), 'X-Part-Count': String(total), 'X-Bundle-Bytes': String(totalBytes) }, body: part,
      });
      if (response.json?.ok !== true || response.json?.index !== index || response.json?.part_sha256 !== partHash || response.json?.bundle_sha256 !== hash) throw v4ProtocolError(`Invalid acknowledgement for bundle part ${index}.`);
      v4ObserveTransfer(this, part.length, Date.now() - started);
    }
  } finally { await input.close(); }
  return await this.v4RequestWithCredentialRetry(this.v4NormalizeUrl('/v4/upload/bundle-parts/commit'), {
    headers: { 'Content-Type': 'application/json', 'X-Participant-Id': state.participant_id, 'X-Session-Id': state.session_id, 'X-Bundle-SHA256': hash, 'X-Expected-Chunks': String((state.chunks ?? []).length), 'X-Bundle-Codec': state.bundle.codec ?? 'pkm-v4-bundle-bin1' },
  });
};

V4Telemetry.prototype.v4UploadAndCommitBundle = async function (state) {
  if (!state.session_closed || !state.bundle?.sha256 || state.status === 'uploaded') return state;
  const filename = this.v4FullPath(this.v4BundlePath(state.session_id));
  const stat = await V4_fs.promises.stat(filename);
  if (stat.size > 16 * 1024 * 1024) throw v4ProtocolError('Final bundle exceeds server transport limit; source remains on disk.');
  if (await v4Sha256File(filename) !== state.bundle.sha256) throw v4ProtocolError('Final bundle checksum mismatch on local disk.');
  const expectedChunks = (state.chunks ?? []).length;
  const url = this.v4NormalizeUrl('/v4/upload/bundle');
  try {
    let response;
    try { response = await this.v4UploadBundleParts(state, filename, stat.size); }
    catch (error) {
      if (error.httpStatus !== 404 && error.httpStatus !== 405) throw error;
      response = await this.v4RequestWithCredentialRetry(url, {
      headers: {
        'Content-Type': 'application/gzip',
        'X-Participant-Id': state.participant_id,
        'X-Session-Id': state.session_id,
        'X-Content-SHA256': state.bundle.sha256,
        'X-Expected-Chunks': String(expectedChunks),
        'X-Bundle-Codec': state.bundle.codec ?? 'pkm-v4-bundle-bin1',
      },
      body: await V4_fs.promises.readFile(filename),
    });
    }
    if (response.json?.ok !== true || response.json?.participant_id !== state.participant_id || response.json?.session_id !== state.session_id || response.json?.bundle_sha256 !== state.bundle.sha256) {
      // Old v4 single-request server may omit the hash on completion; verify via status.
      const remote = response.json?.status === 'completed' ? await this.v4GetServerStatus(state) : null;
      if (!remote || remote.status !== 'completed' || remote.bundle_sha256 !== state.bundle.sha256) throw v4ProtocolError('Bundle receipt identity/checksum mismatch.');
      response.json = { ...response.json, bundle_sha256: remote.bundle_sha256, participant_id: state.participant_id, session_id: state.session_id };
    }
    if (['received', 'processing', 'analysis_failed'].includes(response.json.status)) {
      state.status = 'awaiting_analysis';
      state.reconciled_app_instance = null;
      state.next_retry_at_ms = Date.now() + 15000;
      state.analysis_status = response.json.status;
      await this.v4WriteState(state);
      return state;
    }
    if (response.json.status !== 'completed') throw v4ProtocolError('Unknown server bundle state.');
    state.bundle.acked = true;
    state.status = 'uploaded';
    state.uploaded_at_utc = response.json.completed_at_utc ?? new Date().toISOString();
    state.failure_count = 0;
    state.next_retry_at_ms = 0;
    state.last_error = null;
    await this.v4WriteState(state);
    await this.writeUploadStatus(state.session_id, {
      participant_id: state.participant_id,
      server_url: this.settings.uploadServerUrl,
      status: 'uploaded',
      attempt_count: state.attempt_count,
      uploaded_at_utc: state.uploaded_at_utc,
      response_status: response.status,
      response_body: JSON.stringify({ mode: 'transport-v4-binary', chunks: expectedChunks, bundle_sha256: state.bundle.sha256 }),
      last_error: null,
    });
    // Once the server has atomically completed the session, compact local storage.
    // The server keeps readable research JSON/JSONL; locally we retain a reversible
    // forensic pack + final semantic bundle + small human-readable manifests.
    state = await this.v4CompactLocalStorageAfterUpload(state).catch((error) => {
      console.error('[Telemetry v4] Local post-upload compaction failed; canonical files retained.', error);
      return state;
    });
    return state;
  } catch (error) {
    const detail = error?.response?.json?.detail;
    if (error?.httpStatus === 409 && detail?.code === 'missing_metadata') {
      state.metadata.acked = false;
      this.settings.uploadMetadataIds = (this.settings.uploadMetadataIds ?? []).filter((id) => id !== state.metadata?.id);
      await this.persistSettings();
      await this.v4WriteState(state);
    }
    if (error?.httpStatus === 409 && detail?.code === 'missing_chunks') {
      const missing = new Set((detail.missing ?? []).map(String));
      for (const chunk of state.chunks ?? []) if (missing.has(chunk.id)) chunk.acked = false;
      await this.v4WriteState(state);
    }
    throw error;
  }
};

V4Telemetry.prototype.v4ProcessSession = async function (sessionId, { force = false, retryBlocked = false } = {}) {
  if (this.unloaded) return await this.v4ReadState(sessionId);
  let state = await this.v4ReadState(sessionId);
  state = await this.v4RecoverInterruptedSession(sessionId, state);
  if (state.status === 'uploaded') return state;
  const now = Date.now();
  if (state.status === 'blocked' && !retryBlocked) return state;
  if (state.status === 'blocked' && retryBlocked) { state.status = 'pending'; state.blocked_reason = null; state.reconciled_app_instance = null; await this.v4WriteState(state); }
  if (!force && Number(state.next_retry_at_ms || 0) > now) return state;

  state.attempt_count = (Number(state.attempt_count) || 0) + 1;
  state.last_attempt_utc = new Date().toISOString();
  state.status = state.session_closed ? 'uploading' : 'open';
  await this.v4WriteState(state);

  try {
    await this.v4RecoverSession(sessionId, state.participant_id);
    state = await this.v4ReadState(sessionId, state.participant_id);
    state = await this.v4ReconcileServer(state);
    if (state.status === 'uploaded') return state;
    if (state.session_closed) {
      state = await this.v4BuildFinalBundle(sessionId, state.participant_id);
      // Local canonical compression happens in this background worker, never in the
      // session-stop path. This keeps the manifest's .jsonl.gz reference truthful
      // without making Obsidian shutdown wait for gzip.
      if (this.settings.compressForensicOnStop) {
        await this.compressForensicFile(sessionId, { captureError: false });
      }
    }
    if (state.metadata) state = await this.v4UploadMetadata(state);
    state = await this.v4UploadReadyChunks(state);
    if (state.session_closed) state = await this.v4UploadAndCommitBundle(state);
    state.failure_count = 0;
    if (state.status !== 'awaiting_analysis') state.next_retry_at_ms = 0;
    state.last_error = null; state.blocked_reason = null;
    await this.v4WriteState(state);
    return state;
  } catch (error) {
    state = await this.v4ReadState(sessionId, state.participant_id);
    const classification = v4ClassifyError(error);
    state.status = classification === 'transient' ? (state.session_closed ? 'failed' : 'open') : 'blocked';
    state.blocked_reason = classification === 'transient' ? null : { classification, status: error?.httpStatus || null, code: error?.response?.json?.detail?.code || null };
    state.reconciled_app_instance = null; // ambiguous network outcome: query the server on next attempt
    v4ObserveFailure(this);
    state.failure_count = (Number(state.failure_count) || 0) + 1;
    state.next_retry_at_ms = classification === 'transient' ? Date.now() + Math.max(v4BackoffMs(state.failure_count - 1), error?.retryAfterMs ?? 0) : 0;
    state.last_error = v4Error(error);
    await this.v4WriteState(state);
    if (state.session_closed) {
      await this.writeUploadStatus(sessionId, {
        participant_id: state.participant_id,
        server_url: this.settings.uploadServerUrl,
        status: 'failed',
        attempt_count: state.attempt_count,
        last_attempt_utc: state.last_attempt_utc,
        last_error: state.last_error,
      }).catch(() => {});
    }
    throw error;
  }
};

V4Telemetry.prototype.v4ListSessionIds = async function () {
  const root = this.v4FullPath(this.v4TransportRoot());
  let entries = [];
  try { entries = await V4_fs.promises.readdir(root, { withFileTypes: true }); } catch (_error) { return []; }
  return entries.filter((entry) => entry.isDirectory() && entry.name !== '_metadata').map((entry) => entry.name).sort();
};

V4Telemetry.prototype.v4ImportLegacyPending = async function () {
  const adapter = this.v4Adapter();
  if (!(await adapter.exists(this.logRoot))) return;
  const listing = await adapter.list(this.logRoot);
  const statusFiles = (listing.files ?? []).filter((item) => V4_path.basename(item).startsWith('upload-status-') && item.endsWith('.json'));
  const statusBySession = new Map();

  for (const statusPath of statusFiles) {
    try {
      const status = JSON.parse(await adapter.read(statusPath));
      if (!status.session_id) continue;
      statusBySession.set(status.session_id, status);
      if (!['pending', 'failed', 'uploading'].includes(status.status)) continue;
      const state = await this.v4InitializeSession(status.session_id, status.participant_id ?? this.settings.participantId);
      if (state.imported_legacy_pending || ['uploaded','blocked'].includes(state.status)) continue;
      state.imported_legacy_pending = true;
      state.session_closed = true;
      if (!state.attempt_count && state.status === 'open') { state.status = 'pending'; state.next_retry_at_ms = 0; }
      await this.v4WriteState(state);
    } catch (error) {
      console.error('[Telemetry v4] Failed to import legacy pending session.', error);
    }
  }

  // Crash recovery: an abrupt power/app kill may leave session-*.json with
  // status=running and no upload-status marker. Import those canonical sessions
  // into the durable v4 queue; v4RecoverInterruptedSession will close them as
  // interrupted and preserve every record that reached disk.
  const sessionFiles = (listing.files ?? []).filter((item) => /^session-.+\.json$/.test(V4_path.basename(item)));
  for (const sessionPath of sessionFiles) {
    try {
      const session = JSON.parse(await adapter.read(sessionPath));
      const sessionId = session?.session_id;
      if (!sessionId || (this.isLogging && this.sessionId === sessionId)) continue;
      const status = statusBySession.get(sessionId);
      if (status?.status === 'uploaded') continue;
      const state = await this.v4InitializeSession(sessionId, session?.participant_id ?? status?.participant_id ?? this.settings.participantId);
      if (state.imported_legacy_session || ['uploaded','blocked'].includes(state.status)) continue;
      state.imported_legacy_session = true;
      if (session.status === 'completed' || session.status === 'interrupted') {
        state.session_closed = true;
        if (!state.attempt_count && state.status === 'open') { state.status = 'pending'; state.next_retry_at_ms = 0; }
      }
      await this.v4WriteState(state);
    } catch (error) {
      console.error('[Telemetry v4] Failed to discover recoverable canonical session.', sessionPath, error);
    }
  }
};

V4Telemetry.prototype.v4ProcessAllPending = async function ({ force = false, retryBlocked = false } = {}) {
  if (!this.settings.uploadEnabled || this.unloaded) return { attempted: 0, uploaded: 0 };
  await this.v4ImportLegacyPending();
  const ids = await this.v4ListSessionIds();
  let attempted = 0;
  let uploaded = 0;
  for (const sessionId of ids) {
    if (this.unloaded) break;
    let state;
    try {state=await this.v4ReadState(sessionId);}
    catch(error){console.error('[Telemetry v4] Session metadata unavailable; retained for review.',sessionId,error);continue;}
    if (state.status === 'blocked' && !retryBlocked) continue;
    if (state.status === 'uploaded') {
      if (!state.local_storage?.compacted) {
        try { await this.v4CompactLocalStorageAfterUpload(state); }
        catch (error) { console.error(`[Telemetry v4] Deferred local compaction failed for ${sessionId}.`, error); }
      }
      continue;
    }
    if (!force && Number(state.next_retry_at_ms || 0) > Date.now()) continue;
    attempted += 1;
    try {
      state = await this.v4ProcessSession(sessionId, { force, retryBlocked });
      if (state.status === 'uploaded') uploaded += 1;
    } catch (error) {
      console.error(`[Telemetry v4] Background transfer failed for ${sessionId}; durable queue retained.`, error);
    }
  }
  return { attempted, uploaded };
};

V4Telemetry.prototype.v4GetTransportHealth = async function () {
  const health = { sessions: 0, uploaded: 0, pending: 0, blocked: 0, awaiting_analysis: 0,
    pending_chunks: 0, pending_compressed_bytes: 0, last_uploaded_at_utc: null,
    network: { ...v4NetworkProfile(this) } };
  for (const sessionId of await this.v4ListSessionIds()) {
    try {
      const state = await this.v4ReadState(sessionId);
      health.sessions++;
      if (state.status === 'uploaded') {
        health.uploaded++;
        if (state.uploaded_at_utc && (!health.last_uploaded_at_utc || state.uploaded_at_utc > health.last_uploaded_at_utc)) health.last_uploaded_at_utc = state.uploaded_at_utc;
      } else if (state.status === 'blocked') health.blocked++;
      else if (state.status === 'awaiting_analysis') health.awaiting_analysis++;
      else health.pending++;
      if (state.status !== 'uploaded') for (const chunk of state.chunks ?? []) {
        if (!chunk.acked) { health.pending_chunks++; health.pending_compressed_bytes += Number(chunk.bytes) || 0; }
      }
    } catch (error) { health.blocked++; /* retain invalid state file for forensic diagnosis */ }
  }
  return health;
};

V4Telemetry.prototype.v4KickTransportWorker = function () {
  if (this.unloaded || this.v4WorkerInFlight || !this.settings.uploadEnabled) return;
  queueMicrotask(() => void this.runPendingRetryCycle());
};

V4Telemetry.prototype.startPendingRetryWorker = function () {
  this.stopPendingRetryWorker();
  const kick = () => this.v4KickTransportWorker();
  this.pendingRetryTimer = window.setTimeout(kick, V4_FIRST_RETRY_MS);
  this.pendingRetryInterval = window.setInterval(kick, V4_WORKER_TICK_MS);
  this.pendingRetryOnlineHandler = () => {
    // Online transition bypasses backoff once; server endpoints are idempotent.
    this.v4ForceNextRetry = true;
    kick();
  };
  window.addEventListener('online', this.pendingRetryOnlineHandler);
};

V4Telemetry.prototype.stopPendingRetryWorker = function () {
  if (this.pendingRetryTimer) window.clearTimeout(this.pendingRetryTimer);
  if (this.pendingRetryInterval) window.clearInterval(this.pendingRetryInterval);
  this.pendingRetryTimer = null;
  this.pendingRetryInterval = null;
  if (this.pendingRetryOnlineHandler) window.removeEventListener('online', this.pendingRetryOnlineHandler);
  this.pendingRetryOnlineHandler = null;
  this.v4HttpsAgent?.destroy?.();
  this.v4HttpAgent?.destroy?.();
  this.v4HttpsAgent = null;
  this.v4HttpAgent = null;
  if (this.v4CodecWorker) {
    const worker = this.v4CodecWorker;
    this.v4CodecWorker = null;
    worker.terminate().catch(() => {});
  }
  this.v4RejectCodecWorkerPending?.(new Error('Telemetry v4 worker stopped.'));
};

V4Telemetry.prototype.runPendingRetryCycle = async function () {
  if (this.v4WorkerInFlight || this.unloaded) return;
  this.v4WorkerInFlight = true;
  try {
    await this.ensureUploadCredential();
    const force = Boolean(this.v4ForceNextRetry);
    this.v4ForceNextRetry = false;
    await this.v4ProcessAllPending({ force });
  } catch (error) {
    console.error('[Telemetry v4] Queue worker cycle failed.', error);
  } finally {
    this.v4WorkerInFlight = false;
  }
};

V4Telemetry.prototype.retryPendingUploads = async function ({ showNotice = true } = {}) {
  const result = await this.v4ProcessAllPending({ force: true, retryBlocked: true });
  if (showNotice) new V4Notice(`تلاش دوباره Upload آموزش: ${result.uploaded}/${result.attempted} uploaded.`, 3500);
  return result;
};

V4Telemetry.prototype.scheduleBackgroundSessionTransfer = function (sessionId, participantId, _state) {
  // Never tie stopLogging to a network promise. Mark the durable state closed and
  // let the worker pick it up. The returned task is intentionally not awaited.
  const task = (async () => {
    const state = await this.v4InitializeSession(sessionId, participantId);
    state.session_closed = true;
    state.status = 'pending';
    state.next_retry_at_ms = 0;
    await this.v4WriteState(state);
    await this.v4SealPending(sessionId, participantId, 'session_end').catch(() => {});
    this.v4KickTransportWorker();
  })().catch((error) => console.error('[Telemetry v4] Failed to enqueue completed session.', error));
  this.backgroundTransferTasks?.add?.(task);
  task.finally(() => this.backgroundTransferTasks?.delete?.(task));
  return task;
};

V4Telemetry.prototype.uploadSession = async function (sessionId = this.sessionId, _participantId = this.settings.participantId, { showNotice = true } = {}) {
  if (!sessionId) throw new Error('No session is available to upload.');
  let state = await this.v4ReadState(sessionId);
  state.session_closed = true;
  state.status = 'pending';
  state.next_retry_at_ms = 0;
  await this.v4WriteState(state);
  state = await this.v4ProcessSession(sessionId, { force: true });
  if (showNotice && state.status === 'uploaded') new V4Notice(`Session آموزش ارسال شد: ${sessionId}`, 3500);
  return state.status === 'uploaded';
};

// Canonical local flush + durable disk staging. No network and no compression are
// awaited here. The only extra synchronous contract is a small append to the spool.
V4Telemetry.prototype.flush = async function () {
  if (this.flushPromise) return this.flushPromise;
  if (!this.queue.length && !this.droppedRecords) return;

  this.flushPromise = (async () => {
    await this.ensureFolder(this.logRoot);
    const batch = this.queue.splice(0, this.queue.length);
    if (this.droppedRecords > 0) {
      const count = this.droppedRecords;
      this.droppedRecords = 0;
      const seq = this.nextSequence('errors');
      batch.unshift({
        stream: 'errors',
        record: {
          v: 2, q: seq.q, sq: seq.sq, t: this.elapsedMs(), e: 'records_dropped', c: 'error', s: 'logger',
          x: { count, max_buffered_records: this.settings.maxBufferedRecords },
        },
      });
      this.count('errors', 'records_dropped');
    }

    const groups = new Map();
    for (const item of batch) {
      if (!groups.has(item.stream)) groups.set(item.stream, []);
      groups.get(item.stream).push(item.record);
    }

    try {
      let forensicContent = null;
      for (const [stream, records] of groups) {
        const content = `${records.map((record) => JSON.stringify(record)).join('\n')}\n`;
        await this.appendText(this.streamPath(stream), content);
        if (stream === 'forensic') forensicContent = content;
      }
      // Critical durability ordering: canonical append first, transport spool second.
      // Startup recovery compares q ranges with the canonical file to heal the tiny
      // crash window between these two writes.
      if (forensicContent) await this.v4StageForensicContent(forensicContent);
    } catch (error) {
      this.queue.unshift(...batch);
      console.error('[Telemetry v4] Local flush failed', error);
    } finally {
    }
  })();

  try {
    await this.flushPromise;
  } finally {
    this.flushPromise = null;
    if (this.queue.length) window.setTimeout(() => void this.flush(), 250);
  }
};

// Patch the existing timer cadence only for transport sealing. Capture/checkpoint
// timers remain exactly as defined by the research logger.
const V4LegacyStartTimers = V4Telemetry.prototype.startTimers;
V4Telemetry.prototype.startTimers = function () {
  V4LegacyStartTimers.call(this);
  if (this.liveUploadTimer) window.clearInterval(this.liveUploadTimer);
  this.liveUploadTimer = window.setInterval(() => {
    const state = this.liveUploadState;
    const age = this.v4PendingSinceMs ? Date.now() - this.v4PendingSinceMs : 0;
    if (state?.sessionId && (this.v4PendingBytes ?? 0) > 0 && age >= V4_CHUNK_MAX_AGE_MS) {
      void this.v4SealPending(state.sessionId, state.participantId, 'max_age').catch(() => {});
    }
  }, V4_CHUNK_TIMER_MS);
};

// Session-close durability uses the existing upload-status file written by stopLogging.
// On app shutdown no v4 compression or network work is started; the next launch
// imports that marker and upgrades/rebuilds the disk-backed queue.

const SessionQuality = (() => { const module = { exports: {} };
'use strict';
// Metadata-only audit; reads existing canonical streams without adding capture or changing wire formats.
const streams=["forensic","research","episodes","checkpoints","errors"];
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const positive=n=>natural(n)&&n>0;
const ratio=(n,d)=>positive(d)?n/d:null;
function validBoundary(b,id){return !!b&&b.schema_version==='1.0.0'&&b.session_id===id&&natural(b.generated_q)&&streams.every(s=>natural(b.generated_sq?.[s]))&&streams.reduce((n,s)=>n+b.generated_sq[s],0)===b.generated_q;}

async function auditStreams(sources,manifest,boundary=null,hashFactory=null){
  const closed=manifest.status==='completed';
  const exact=closed&&validBoundary(boundary,manifest.session_id);
  const per={};const cursors=[];let malformed=0,readErrors=0,orderErrors=0,duplicates=0,observed=0,lastQ=0,globalGaps=0,drops=0,invalidDropMarkers=0,heartbeatCount=0,lastHeartbeat=0,maxHeartbeatGap=0,heartbeatGaps=0,heartbeatUncovered=0;
  const gaps=[];const heartbeatPeriod=Number(manifest.settings?.heartbeatSeconds);
  const heartbeatLimit=Number.isFinite(heartbeatPeriod)&&heartbeatPeriod>0?Math.max(5,heartbeatPeriod)*2500:null;
  function gap(from,to){if(to<from)return;globalGaps+=to-from+1;if(gaps.length<32)gaps.push([from,to]);}
  function heartbeat(t){if(!Number.isFinite(t)||t<lastHeartbeat)return;const d=t-lastHeartbeat;maxHeartbeatGap=Math.max(maxHeartbeatGap,d);if(heartbeatLimit!==null&&d>heartbeatLimit){heartbeatGaps++;heartbeatUncovered+=Math.max(0,d-heartbeatLimit);}lastHeartbeat=t;}
  async function advance(c){
    c.row=null;
    try{
      for(;;){
        const {value:r,done}=await c.it.next();if(done)return;
        if(!r||!positive(r.q)||!positive(r.sq)||typeof r.e!=='string'){c.stats.malformed++;malformed++;continue;}
        if(r.q<=c.lastQ||r.sq<=c.lastSq){c.stats.order_errors++;orderErrors++;}
        if(r.sq>c.lastSq+1)c.stats.observed_sq_gaps+=r.sq-c.lastSq-1;
        if(r.sq>c.lastSq)c.lastSq=r.sq;
        c.lastQ=Math.max(c.lastQ,r.q);
        c.stats.max_sq=c.lastSq;c.stats.valid_records++;c.counts.set(r.e,(c.counts.get(r.e)||0)+1);
        c.hash?.update(String(r.q)+':'+String(r.sq)+'\n');
        c.row=r;return;
      }
    }catch(_){c.stats.read_error=true;readErrors++;}
  }
  try{
    for(const s of streams){
      const source=sources[s];const stats={present:source.present,valid_records:0,malformed:0,read_error:false,order_errors:0,observed_sq_gaps:0,max_sq:0,expected_records:null,count_mismatch:null,generated_records:exact?boundary.generated_sq[s]:null,missing_records:null,sequence_sha256:null};
      per[s]=stats;
      const c={name:s,stats,it:source.rows[Symbol.asyncIterator](),counts:new Map(),lastQ:0,lastSq:0,hash:hashFactory?hashFactory():null,row:null};cursors.push(c);await advance(c);
    }
    for(;;){
      let next=null;
      for(const c of cursors)if(c.row&&(!next||c.row.q<next.row.q))next=c;
      if(!next)break;
      const r=next.row;
      if(r.q===lastQ){duplicates++;}
      else if(r.q<lastQ){orderErrors++;}
      else{
        gap(lastQ+1,r.q-1);lastQ=r.q;observed++;
        if(next.name==='errors'&&r.e==='records_dropped'){
          if(natural(r.x?.count))drops+=r.x.count;else invalidDropMarkers++;
        }
        if(next.name==='forensic'&&r.e==='heartbeat'&&Number.isFinite(r.t)&&r.t>=0){heartbeat(r.t);heartbeatCount++;}
      }
      await advance(next);
    }
  }finally{for(const c of cursors)if(typeof c.it.return==='function')await c.it.return().catch(()=>{});}
  let countMismatches=0,unknownCounts=0,missingFiles=0;
  for(const c of cursors){
    const s=c.name,st=c.stats,expected=manifest.event_counts?.[s];
    if(expected&&typeof expected==='object'&&!Array.isArray(expected)&&Object.values(expected).every(natural)){
      st.expected_records=Object.values(expected).reduce((n,x)=>n+x,0);
      st.count_mismatch=[...new Set([...Object.keys(expected),...c.counts.keys()])].some(e=>(expected[e]||0)!==(c.counts.get(e)||0));
      if(st.count_mismatch)countMismatches++;
    }else unknownCounts++;
    if(!st.present&&st.expected_records!==0)missingFiles++;
    if(exact&&st.generated_records>=st.max_sq&&!st.malformed&&!st.read_error&&!st.order_errors)st.missing_records=st.observed_sq_gaps+st.generated_records-st.max_sq;
    st.sequence_sha256=c.hash?.digest('hex')??null;
  }
  if(exact&&boundary.generated_q>=lastQ)gap(lastQ+1,boundary.generated_q);
  const reliable=exact&&!malformed&&!readErrors&&!orderErrors&&!duplicates&&boundary.generated_q>=lastQ&&streams.every(s=>per[s].max_sq<=boundary.generated_sq[s]);
  const missing=reliable?globalGaps:null;
  const streamMissing=reliable?streams.reduce((n,s)=>n+per[s].missing_records,0):null;
  const consistent=reliable&&streamMissing===missing&&observed+missing===boundary.generated_q;
  const captureComplete=consistent?ratio(observed,boundary.generated_q):null;
  const totalDuration=Number.isFinite(manifest.duration_ms)&&manifest.duration_ms>=0?manifest.duration_ms:null;
  if(heartbeatCount&&totalDuration!==null)heartbeat(totalDuration);
  const issues={malformed_records:malformed,stream_read_errors:readErrors,sequence_order_errors:orderErrors,duplicate_global_q:duplicates,manifest_count_mismatches:countMismatches,unknown_manifest_stream_counts:unknownCounts,missing_stream_files:missingFiles,invalid_drop_markers:invalidDropMarkers,drop_gap_mismatch:consistent?drops!==missing:null};
  const knownBad=malformed||readErrors||orderErrors||duplicates||countMismatches||missingFiles||invalidDropMarkers||(consistent&&(missing>0||drops!==missing));
  return {quality_schema_version:'1.0.0',session_id:manifest.session_id,session_status:manifest.status,
    status:knownBad?'incomplete':!consistent||unknownCounts?'indeterminate':'verified_local_sequences',
    plugin_version:manifest.environment?.plugin_version??null,research_schema_version:manifest.schema_version??null,
    capture:{basis:'allocated record IDs; not all real-world activity',boundary_verified:exact,generated_records:exact?boundary.generated_q:null,unique_persisted_records:observed,
      completeness:captureComplete,missing_event_count:consistent?missing:null,observed_sequence_gaps:globalGaps,observed_gap_examples:gaps,highest_observed_q:lastQ,
      reported_buffer_drops:drops,reported_drops_are_complete:consistent&&drops===missing,streams:per,issues},
    timing:{duration_ms:totalDuration,heartbeat_count:heartbeatCount,heartbeat_gap_threshold_ms:heartbeatLimit,heartbeat_gap_count:heartbeatCount&&heartbeatLimit!==null?heartbeatGaps:null,max_heartbeat_gap_ms:heartbeatCount?maxHeartbeatGap:null,
      heartbeat_excess_gap_ms:heartbeatCount&&heartbeatLimit!==null?heartbeatUncovered:null,unobserved_activity_ms:null,clock_discontinuities:exact&&natural(boundary.clock_discontinuities)?boundary.clock_discontinuities:null,clock_sample_count:exact&&natural(boundary.clock_sample_count)?boundary.clock_sample_count:null,wall_monotonic_delta_ms:exact&&Number.isFinite(boundary.wall_monotonic_delta_ms)?boundary.wall_monotonic_delta_ms:null},
    learning:{completed_exercises:exact&&natural(boundary.completed_exercises)?boundary.completed_exercises:null,assisted_exercises:exact&&natural(boundary.assisted_exercises)&&boundary.assisted_exercises<=boundary.completed_exercises?boundary.assisted_exercises:null,assisted_exercise_rate:exact&&natural(boundary.assisted_exercises)&&positive(boundary.completed_exercises)&&boundary.assisted_exercises<=boundary.completed_exercises?boundary.assisted_exercises/boundary.completed_exercises:null,definition:'completion transitions during this recorded session, assistance from existing exercise or hint state'},
    upload:{status:'unknown',server_independent_validation:null}};
}

function uploadQuality(report,state){
  const unavailable={status:'unknown',server_independent_validation:null,acknowledged_forensic_records:null,transport_record_coverage:null};
  if(!state||state.session_id!==report.session_id||!Array.isArray(state.chunks))return unavailable;
  const chunks=state.chunks;
  if(chunks.some(c=>!c||typeof c.id!=='string'&&!Number.isSafeInteger(c.id)||!natural(c.event_count))||new Set(chunks.map(c=>String(c.id))).size!==chunks.length)return {...unavailable,status:state.status??'unknown'};
  const total=chunks.reduce((n,c)=>n+c.event_count,0),acked=chunks.filter(c=>c.acked===true).reduce((n,c)=>n+c.event_count,0);
  const f=report.capture?.streams?.forensic?.valid_records;
  const semantic=streams.filter(s=>s!=='forensic').reduce((n,s)=>n+(report.capture?.streams?.[s]?.valid_records??0),0);
  const finalAck=state.status==='uploaded'&&state.session_closed===true&&state.bundle?.acked===true&&/^[a-f0-9]{64}$/.test(state.bundle?.sha256||'');
  const comparable=natural(f)&&total===f&&!report.capture?.issues?.stream_read_errors&&!report.capture?.issues?.malformed_records&&!report.capture?.issues?.missing_stream_files;
  return {status:state.status??'unknown',acknowledged_chunks:chunks.filter(c=>c.acked===true).length,expected_chunks:chunks.length,
    acknowledged_forensic_records:acked,staged_forensic_records:total,final_bundle_acknowledged:finalAck,final_bundle_sha256:finalAck?state.bundle.sha256:null,
    transport_record_coverage:comparable?ratio((finalAck?f:acked)+(finalAck?semantic:0),f+semantic):null,
    coverage_basis:'acknowledged chunk counts and final bundle receipt; not independent server record verification',
    server_independent_validation:null};
}

const fs=require('node:fs');
const fsp=require('node:fs/promises');
const path=require('node:path');
const zlib=require('node:zlib');
const crypto=require('node:crypto');
const readline=require('node:readline');
const prefixes={forensic:'forensic-raw',research:'research-events',episodes:'research-episodes',checkpoints:'checkpoints',errors:'errors'};
const safeId=id=>typeof id==='string'&&/^[A-Za-z0-9._-]{1,240}$/.test(id)&&id!=='.'&&id!=='..';
async function regular(filename){
  try{const st=await fsp.lstat(filename);if(!st.isFile()||st.isSymbolicLink())throw Error('unsafe_audit_input');return true;}
  catch(e){if(e.code==='ENOENT')return false;throw e;}
}
async function readJson(filename){
  if(!await regular(filename))return null;
  const st=await fsp.stat(filename);if(st.size>16*1024*1024)throw Error('audit_metadata_too_large');
  return JSON.parse(await fsp.readFile(filename,'utf8'));
}
async function* rows(filename,gzip){
  if(!filename)return;
  const file=fs.createReadStream(filename);
  const input=gzip?zlib.createGunzip():file;
  if(gzip){file.on('error',e=>input.destroy(e));file.pipe(input);}
  const lines=readline.createInterface({input,crlfDelay:Infinity});
  try{for await(const line of lines){if(!line.trim())continue;try{yield JSON.parse(line);}catch(_){yield null;}}}
  finally{lines.close();input.destroy();file.destroy();}
}
async function auditDirectory(dir,id){
  if(!safeId(id))throw Error('invalid_session_id');
  const manifest=await readJson(path.join(dir,'session-'+id+'.json'));
  if(!manifest||manifest.session_id!==id)throw Error('session_manifest_missing_or_mismatch');
  if(!['completed','interrupted'].includes(manifest.status))throw Error('session_not_closed');
  const boundary=await readJson(path.join(dir,'quality-boundary-'+id+'.json'));
  const sources={};
  for(const s of streams){
    const plain=path.join(dir,prefixes[s]+'-'+id+'.jsonl');
    const exists=await regular(plain);const gz=!exists&&s==='forensic'&&await regular(plain+'.gz');
    sources[s]={present:exists||gz,rows:rows(exists?plain:gz?plain+'.gz':null,gz)};
  }
  const compacted=await readJson(path.join(dir,'.transport-v4',id,'local-storage.json'));
  if(compacted?.compacted===true||(!Object.values(sources).some(s=>s.present)&&Object.values(manifest.event_counts||{}).some(g=>Object.values(g||{}).some(n=>n>0))))throw Error('canonical_streams_unavailable_use_retained_report_or_reconstruct');
  return auditStreams(sources,manifest,boundary,()=>crypto.createHash('sha256'));
}
// Claims contain only aggregate quality metadata and sequence hashes, never event payloads.
function makeClaim(report,boundary){
  if(!report||!validBoundary(boundary,report.session_id)||report.session_status!=='completed')return null;
  const c=report.capture;
  if(!c||!c.boundary_verified||!streams.every(s=>typeof c.streams?.[s]?.sequence_sha256==='string'&&/^[a-f0-9]{64}$/.test(c.streams[s].sequence_sha256))||c.issues?.stream_read_errors||c.issues?.malformed_records||c.issues?.sequence_order_errors||c.issues?.duplicate_global_q||c.issues?.manifest_count_mismatches||c.issues?.unknown_manifest_stream_counts||c.issues?.missing_stream_files||c.missing_event_count===null)return null;
  return {schema_version:'1.0.0',session_id:report.session_id,generated_q:boundary.generated_q,generated_sq:{...boundary.generated_sq},
    streams:Object.fromEntries(streams.map(s=>[s,{records:c.streams[s].valid_records,sequence_sha256:c.streams[s].sequence_sha256}])),
    reported_buffer_drops:c.reported_buffer_drops,
    diagnostics:{clock_discontinuities:report.timing.clock_discontinuities,clock_sample_count:report.timing.clock_sample_count,
      heartbeat_excess_gap_ms:report.timing.heartbeat_excess_gap_ms,completed_exercises:report.learning.completed_exercises,assisted_exercises:report.learning.assisted_exercises}};
}
module.exports={auditStreams,auditDirectory,uploadQuality,validBoundary,makeClaim};

return module.exports; })();
// ---- 93-telemetry-08-resilience.js ----
// Local resilience layer for v4. No network request is ever awaited by an editor callback.
// No content-capture settings are changed here.
const R_fs = require('node:fs');
const R_path = require('node:path');
const R_crypto = require('node:crypto');
const R_Telemetry = IntegratedTelemetry.TelemetrySubsystem;
const R_legacyStart = R_Telemetry.prototype.startLogging;
const R_legacyOnload = R_Telemetry.prototype.onload;
const R_legacyRecover = R_Telemetry.prototype.v4RecoverInterruptedSession;
const R_legacyAllPending = R_Telemetry.prototype.v4ProcessAllPending;

R_Telemetry.prototype.onload = async function () {
  await R_legacyOnload.call(this);
  this.queueBytes = 0;
  this.flushFailureCount = 0;
  this.lastKnownLocalBytes = 0;
  this.lastBudgetScanAt = 0;
  this.storageSuspended = false;
  this.rStagingGap = false;
  this.qualityDrops = Object.create(null);
};

R_Telemetry.prototype.rFull = function (relative) { return this.v4FullPath(relative); };
R_Telemetry.prototype.rJournal = function (id = this.sessionId) {
  return this.rFull(`${this.logRoot}/wal-${id}.json`);
};
R_Telemetry.prototype.rAtomicJson = async function (filename, value) {
  await R_fs.promises.mkdir(R_path.dirname(filename), { recursive: true });
  await OperationalSqlite.atomicWrite(filename,JSON.stringify(value));
};

// Reconcile a torn last line after hard power loss, then return the latest committed
// stream sequence. Read from the end instead of loading multi-day logs into memory.
R_Telemetry.prototype.rLastSequence = async function (filename) {
  let handle;
  try { handle = await R_fs.promises.open(filename, 'r+'); }
  catch (error) { if (error?.code === 'ENOENT') return 0; throw error; }
  try {
    let size = (await handle.stat()).size;
    if (!size) return 0;
    // A normal line can be large (e.g. paste); progressively read at most 32 MiB.
    let span = Math.min(size, 65536);
    while (true) {
      const data = Buffer.alloc(span);
      await handle.read(data, 0, span, size - span);
      const text = data.toString('utf8');
      const lastNewline = text.lastIndexOf('\n');
      if (lastNewline === -1 || (lastNewline === text.length - 1 && text.lastIndexOf('\n', lastNewline - 1) === -1 && span < size)) {
        if (span < Math.min(size, 32 * 1024 * 1024)) { span = Math.min(size, span * 2); continue; }
        if (span !== size) throw new Error('Record exceeds maximum recoverable tail size');
      }
      const priorNewline = text.lastIndexOf('\n', lastNewline - 1);
      const finalLine = text.slice(priorNewline + 1, lastNewline === text.length - 1 ? lastNewline : text.length);
      let q = 0;
      if (lastNewline === text.length - 1) {
        try { q = Number(JSON.parse(finalLine).sq); }
        catch (error) { throw new Error(`Corrupt completed JSONL record in ${filename}: ${error.message}`); }
      } else {
        // The last write was torn. Reclaim only the incomplete tail; the WAL
        // contains its original records and can replay them.
        const valid = text.slice(priorNewline + 1, lastNewline);
        const newlineByte = data.lastIndexOf(10);
        const trimTo = size - span + newlineByte + 1;
        await handle.truncate(trimTo);
        await handle.sync();
        if (valid) q = Number(JSON.parse(valid).sq);
        this.tornTailCount = (this.tornTailCount || 0) + 1;
      }
      if (!Number.isSafeInteger(q) || q < 0) throw new Error('Invalid stream sequence');
      return q;
    }
  } finally { await handle.close(); }
};

R_Telemetry.prototype.rAppendOnce = async function (stream, records, sessionId) {
  const filename = this.rFull(this.streamPath(stream, sessionId));
  const last = await this.rLastSequence(filename);
  const pending = records.filter(record => Number(record.sq) > last);
  if (!pending.length) return '';
  // A gap inside this stream means the session is not fully recoverable; do not
  // silently claim continuity. Different streams intentionally interleave q's.
  // Intentional adaptive sampling can leave sequence gaps; quality records describe them.
  // Never confuse gaps with duplicate committed records.
  const content = pending.map(r => JSON.stringify(r)).join('\n') + '\n';
  await R_fs.promises.mkdir(R_path.dirname(filename), { recursive: true });
  const h=await R_fs.promises.open(filename,'a',0o600);
  try {await h.writeFile(content,'utf8');await h.sync();}finally{await h.close();}
  await OperationalSqlite.syncDir(R_path.dirname(filename));
  return content;
};

R_Telemetry.prototype.rJournalIndexArgs = function(sessionId){
  return [this.v4FullPath(this.v4StatePath(sessionId)),this.v4DefaultState(sessionId),this.app.appId];
};
R_Telemetry.prototype.rReplayJournal = async function (sessionId) {
  const filename = this.rJournal(sessionId);
  let journal;
  try { journal = JSON.parse(await R_fs.promises.readFile(filename, 'utf8')); }
  catch (error) {
    if(error?.code==='ENOENT') {await TelemetryStateStore.assertNoPending(...this.rJournalIndexArgs(sessionId));return false;}
    throw error;
  }
  if (journal.session_id !== sessionId || !journal.groups || journal.version !== 1) throw new Error('Invalid WAL identity/schema');
  await TelemetryStateStore.beginJournal(...this.rJournalIndexArgs(sessionId),journal);
  for (const [stream, records] of Object.entries(journal.groups)) {
    if (!['forensic','research','episodes','checkpoints','errors'].includes(stream) || !Array.isArray(records)) throw new Error('Invalid WAL stream');
    await this.rAppendOnce(stream, records, sessionId);
  }
  await TelemetryStateStore.finishJournal(...this.rJournalIndexArgs(sessionId),journal);
  await R_fs.promises.unlink(filename);
  await OperationalSqlite.syncDir(R_path.dirname(filename));
  // v4 canonical forensic recovery makes up any crash window between local append
  // and spool append. The journal is never treated as network acknowledgement.
  return true;
};

// An unclean shutdown can tear a canonical tail even after its WAL was removed.
// Repair only manifests still marked running, once per application launch, before
// v4 tries to read the complete JSONL streams of interrupted sessions.
R_Telemetry.prototype.rRepairInterruptedTails = async function (names) {
  const root = this.rFull(this.logRoot);
  for (const name of names.filter(n => /^session-[A-Za-z0-9._-]+\.json$/.test(n))) {
    let manifest;
    try { manifest = JSON.parse(await R_fs.promises.readFile(R_path.join(root,name),'utf8')); }
    catch (error) { console.error('[School Recorder] Cannot inspect interrupted manifest.',name,error); continue; }
    const id = manifest?.session_id;
    if (!id || manifest.status !== 'running' || (this.isLogging && id === this.sessionId)) continue;
    for (const stream of ['forensic','research','episodes','checkpoints','errors']) {
      await this.rLastSequence(this.rFull(this.streamPath(stream,id)));
    }
  }
};

R_Telemetry.prototype.rReplayAllJournals = async function () {
  if (this.rReplayPromise) return this.rReplayPromise;
  this.rReplayPromise = (async () => {
    const dir = this.rFull(this.logRoot);
    let names;
    try { names = await R_fs.promises.readdir(dir); }
    catch (error) { if (error?.code === 'ENOENT') return; throw error; }
    if (!this.rTailsRecovered) {
      await this.rRepairInterruptedTails(names);
      this.rTailsRecovered = true;
    }
    const journals=names.filter(n => /^wal-[A-Za-z0-9._-]+\.json$/.test(n));
    for(const id of await this.v4ListSessionIds()){
      if(this.isLogging&&id===this.sessionId)continue;
      if(!journals.includes('wal-'+id+'.json'))await TelemetryStateStore.assertNoPending(...this.rJournalIndexArgs(id));
    }
    for (const name of journals) {
      const id = name.slice(4, -5);
      if (this.isLogging && id === this.sessionId) continue; // active flush owns its journal
      await this.rReplayJournal(id);
    }
  })();
  try { return await this.rReplayPromise; }
  finally { this.rReplayPromise = null; }
};

R_Telemetry.prototype.startLogging = async function (...args) {
  // Replay before a new session starts; never overwrite a previous uncommitted batch.
  try { await this.rReplayAllJournals(); }
  catch (error) {
    console.error('[School Recorder] WAL recovery failed; capture paused to protect previous data.', error);
    this.rSuspend('wal_recovery_failed', error);
    return;
  }
  this.queueBytes = 0;
  this.storageSuspended = false;
  this.rStagingGap = false;
  this.flushFailureCount = 0;
  return R_legacyStart.apply(this, args);
};
R_Telemetry.prototype.v4RecoverInterruptedSession = async function (sessionId, state) {
  if (!(this.isLogging && this.sessionId === sessionId)) await this.rReplayJournal(sessionId);
  return R_legacyRecover.call(this, sessionId, state);
};
R_Telemetry.prototype.v4ProcessAllPending = async function (...args) {
  await this.rReplayAllJournals();
  return R_legacyAllPending.apply(this, args);
};

R_Telemetry.prototype.rReportHealth = async function (kind, error) {
  const filename = this.rFull(`${this.logRoot}/recorder-health.json`);
  const report = { session_id: this.sessionId, at_utc: new Date().toISOString(), status: kind,
    error_code: error?.code || error?.name || 'unknown', queue_bytes: this.queueBytes || 0,
    pending_records: this.queue?.length || 0, dropped_records: this.droppedRecords || 0,
    torn_tail_count: this.tornTailCount || 0, dropped_by_event: this.qualityDrops || {} };
  try { await this.rAtomicJson(filename, report); }
  catch (writeError) { console.error('[School Recorder] Health report could not be persisted.', writeError); }
};
R_Telemetry.prototype.rSuspend = function (reason, error) {
  if (this.storageSuspended) return;
  this.storageSuspended = true;
  if (this.flushTimer) window.clearTimeout(this.flushTimer);
  this.flushTimer = null;
  this.isLogging = false; // next boot marks previous manifest as interrupted.
  this.stopTimers();
  console.error('[School Recorder] Capture paused; lessons and Obsidian remain unaffected.', reason, error);
  void this.rReportHealth(reason, error);
};
R_Telemetry.prototype.rOptional = function (stream, record) {
  return stream === 'forensic' && (
    ['pointer_move','pointermove','mouse_move','mousemove','wheel','scroll','scroll_event','editor_ui_update','layout_changed','workspace_resized'].includes(record.e) ||
    (record.c === 'pointer' && /move/.test(record.e))
  );
};
R_Telemetry.prototype.rNoteDrop = function (stream, record) {
  this.droppedRecords++;
  this.qualityDrops[record.e] = (this.qualityDrops[record.e] || 0) + 1;
  // Counters are incremented before enqueue by the base recorder. Drop accounting
  // must reflect the actual committed stream or v4 server validation rejects it.
  const group = this.counts?.[stream];
  if (group && group[record.e] > 0) group[record.e]--;
};
R_Telemetry.prototype.enqueue = function (stream, record) {
  if (this.storageSuspended) return false;
  // Serialize once: exact UTF-8 budget and no repeat JSON encoding in flush.
  let line;
  try { line = JSON.stringify(record) + '\n'; }
  catch (error) { this.rSuspend('serialization_error', error); return false; }
  const bytes = Buffer.byteLength(line, 'utf8');
  const limit = Math.max(65536, Number(this.settings.maxBufferedBytes) || 8 * 1024 * 1024);
  const optional = this.rOptional(stream, record);
  if (bytes > limit) {
    // A single huge patch cannot be buffered safely. Explicitly flag the gap and
    // pause capture, rather than silently truncating changes and corrupting replay.
    this.rNoteDrop(stream,record);
    this.rSuspend('oversize_essential_record', new Error(`Record bytes ${bytes} exceed queue budget ${limit}`));
    return false;
  }
  if (optional && (this.queueBytes + bytes > limit * .8 || this.queue.length >= this.settings.maxBufferedRecords)) {
    this.rNoteDrop(stream,record);
    return false;
  }
  // Sacrifice already buffered optional records first, never essential text edits.
  if (this.queueBytes + bytes > limit || this.queue.length >= this.settings.maxBufferedRecords) {
    for (let i=this.queue.length-1; i>=0 && (this.queueBytes + bytes > limit || this.queue.length >= this.settings.maxBufferedRecords); i--) {
      const item = this.queue[i];
      if (this.rOptional(item.stream, item.record)) {
        this.queue.splice(i,1); this.queueBytes -= item.bytes || Buffer.byteLength(item.line || '', 'utf8');
        this.rNoteDrop(item.stream,item.record);
      }
    }
  }
  if (this.queueBytes + bytes > limit || this.queue.length >= this.settings.maxBufferedRecords) {
    this.rNoteDrop(stream,record);
    this.rSuspend('buffer_capacity_exhausted', new Error('Critical record cannot fit in bounded memory'));
    return false;
  }
  this.queue.push({stream,record,line,bytes});
  this.queueBytes += bytes;
  if (!this.flushTimer && !this.flushPromise) {
    this.flushTimer = window.setTimeout(() => { this.flushTimer=null; void this.flush(); }, Math.max(100,this.settings.flushIntervalMs));
  }
  return true;
};

R_Telemetry.prototype.rDiskBudget = async function (incomingBytes) {
  const now = Date.now();
  const fullRoot = this.rFull(this.logRoot);
  if (now - this.lastBudgetScanAt > 60000) {
    let total = 0;
    const visit = async (dir) => {
      for (const item of await R_fs.promises.readdir(dir,{withFileTypes:true})) {
        const full = R_path.join(dir,item.name);
        if (item.isDirectory()) await visit(full);
        else if (item.isFile()) total += (await R_fs.promises.stat(full)).size;
      }
    };
    try { await visit(fullRoot); }
    catch (error) { if (error?.code !== 'ENOENT') throw error; }
    this.lastKnownLocalBytes = total; this.lastBudgetScanAt = now;
  }
  const limit = Number(this.settings.maxLocalLogBytes) || 100*1024*1024;
  if (this.lastKnownLocalBytes + incomingBytes > limit) {
    const err = new Error(`Local telemetry budget ${limit} bytes exceeded`); err.code = 'TELEMETRY_QUOTA'; throw err;
  }
  if (typeof R_fs.promises.statfs === 'function') {
    const stat = await R_fs.promises.statfs(fullRoot);
    const free = Number(stat.bavail) * Number(stat.bsize);
    if (free - incomingBytes < (Number(this.settings.minFreeDiskBytes) || 500*1024*1024)) {
      const err = new Error('Reserved disk free space would be exhausted'); err.code='TELEMETRY_DISK_RESERVE'; throw err;
    }
  }
};

R_Telemetry.prototype.flush = async function () {
  if (this.flushPromise) return this.flushPromise;
  if (this.storageSuspended) return;
  if (this.flushTimer) window.clearTimeout(this.flushTimer);
  this.flushTimer = null;
  if (!this.queue?.length && !this.droppedRecords) return;
  this.flushPromise = (async () => {
    let batch;
    try {
      await this.ensureFolder(this.logRoot);
      await this.rReplayJournal(this.sessionId); // idempotent after partial failure
      const dropped = this.droppedRecords;
      const droppedByType = this.qualityDrops;
      // Bound work per turn: normally <=512 KiB canonical payload per disk flush.
      // A single valid larger record remains atomic, subject to the 8 MiB buffer cap.
      let take = 0, batchBytes = 0;
      const target = 512 * 1024;
      for (const item of this.queue) {
        const itemBytes = item.bytes || Buffer.byteLength(JSON.stringify(item.record) + '\n');
        if (take && batchBytes + itemBytes > target) break;
        batchBytes += itemBytes; take++;
      }
      batch = this.queue.splice(0, take);
      this.queueBytes = Math.max(0, this.queueBytes - batchBytes);
      this.droppedRecords = 0; this.qualityDrops = Object.create(null);
      if (dropped) {
        const seq = this.nextSequence('errors');
        batch.push({stream:'errors',record:{v:2,q:seq.q,sq:seq.sq,t:this.elapsedMs(),e:'records_dropped',c:'error',s:'logger',
          x:{count:dropped,by_event:droppedByType,reason:'adaptive_capacity',max_buffered_bytes:this.settings.maxBufferedBytes}}});
        this.count('errors','records_dropped');
      }
      const groups = {};
      for (const item of batch) (groups[item.stream] ||= []).push(item.record);
      const estimate = batch.reduce((sum,item)=>sum+(item.bytes || Buffer.byteLength(JSON.stringify(item.record)+'\n')),0);
      await this.rDiskBudget(estimate * 4 + 4096); // transient canonical + WAL + spool headroom
      // Atomic journal first. Replayed after crash, reconciled by stream sequence.
      const journal={version:1,session_id:this.sessionId,groups};
      await this.rAtomicJson(this.rJournal(),journal);
      await TelemetryStateStore.beginJournal(...this.rJournalIndexArgs(this.sessionId),journal);
      let forensic = '';
      for (const [stream,records] of Object.entries(groups)) {
        const added = await this.rAppendOnce(stream,records,this.sessionId);
        if (stream === 'forensic') forensic = added;
      }
      await TelemetryStateStore.finishJournal(...this.rJournalIndexArgs(this.sessionId),journal);
      await R_fs.promises.unlink(this.rJournal());
      await OperationalSqlite.syncDir(R_path.dirname(this.rJournal()));
      this.lastKnownLocalBytes += estimate * 2; // canonical + staged transport (conservative until next scan)
      this.flushFailureCount = 0;
      // The canonical stream is authoritative; v4 recovery heals staging gaps.
      if (forensic && !this.rStagingGap) {
        try { await this.v4StageForensicContent(forensic); }
        catch (error) {
          // Never stage later q ranges ahead of an earlier missing range. v4's
          // closed-session canonical recovery appends the entire missing suffix.
          this.rStagingGap = true;
          console.error('[School Recorder] Spool deferred; canonical log remains durable.',error);
        }
      }
    } catch (error) {
      if (batch?.some(item => item.stream === 'forensic')) this.rStagingGap = true;
      if (batch) {
        this.queue.unshift(...batch);
        this.queueBytes += batch.reduce((sum,item)=>sum + (item.bytes || Buffer.byteLength(JSON.stringify(item.record)+'\n')),0);
      }
      this.flushFailureCount++;
      console.error('[School Recorder] Flush deferred.',error);
      if (['ENOSPC','EDQUOT','EROFS','EACCES','TELEMETRY_QUOTA','TELEMETRY_DISK_RESERVE'].includes(error?.code) || this.flushFailureCount >= 5) {
        this.rSuspend('storage_unavailable',error);
      } else { void this.rReportHealth('flush_retry',error); }
    }
  })();
  try { await this.flushPromise; }
  finally {
    this.flushPromise=null;
    if (!this.storageSuspended && (this.queue.length || this.droppedRecords)) {
      const pause=this.flushFailureCount ? Math.min(60000,1000 * 2 ** Math.min(this.flushFailureCount,6)) : 100;
      if (!this.flushTimer) this.flushTimer=window.setTimeout(()=>{this.flushTimer=null;void this.flush();},pause);
    }
  }
};



// Quality diagnostics use only counters, clock comparisons and existing course state.
// No new raw capture, no new destination, no change to the transport version.
R_Telemetry.prototype.rQualityClockSample=function(){
  const d=this.qualityDiagnostics;if(!d)return;
  const wall=Date.now(),mono=performance.now();
  if(Math.abs((wall-d.lastWall)-(mono-d.lastMono))>2000)d.clockDiscontinuities++;
  d.lastWall=wall;d.lastMono=mono;d.clockSamples++;
};
R_Telemetry.prototype.rQualityExercise=function(assisted){
  if(!this.isLogging||this.qualityCaptureSealed||!this.qualityDiagnostics)return;
  this.qualityDiagnostics.completed++;
  if(assisted===true)this.qualityDiagnostics.assisted++;
};
const R_qualityManifest=R_Telemetry.prototype.writeSessionManifest;
R_Telemetry.prototype.writeSessionManifest=async function(status,reason){
  if(status==='completed'){
    this.rQualityClockSample();
    const d=this.qualityDiagnostics;
    const boundary={schema_version:'1.0.0',session_id:this.sessionId,generated_q:this.globalSequence,
      generated_sq:{...this.streamSequences},
      clock_discontinuities:d?.clockDiscontinuities??null,clock_sample_count:d?.clockSamples??null,
      completed_exercises:d?.completed??null,assisted_exercises:d?.assisted??null,
      wall_monotonic_delta_ms:Date.now()-Date.parse(this.sessionStartedUtc)-this.elapsedMs()};
    if(!SessionQuality.validBoundary(boundary,this.sessionId))throw Error('invalid_session_quality_boundary');
    await this.rAtomicJson(this.rFull(this.logRoot+'/quality-boundary-'+this.sessionId+'.json'),boundary);
  }
  const id=this.sessionId;
  const result=await R_qualityManifest.call(this,status,reason);
  // Ordinary closed sessions get a local report without needing connectivity.
  // Shutdown does not wait for a potentially large stream audit; the retry worker
  // or explicit offline audit can finish it next time.
  if(status==='completed'&&!this.unloaded&&reason!=='app_quit'&&reason!=='plugin_unload'){
    void this.rQualityReport(id,null).catch(error=>console.error('[Learning Coach] Local quality audit deferred.',error));
  }
  return result;
};
R_Telemetry.prototype.rQualityReport=async function(id,state,{refresh=false}={}){
  const filename=this.rFull(this.logRoot+'/quality-report-'+id+'.json');
  return OperationalSqlite.serial('session-quality:'+filename,async()=>{
  let report;
  if(!refresh){
    try{report=JSON.parse(await R_fs.promises.readFile(filename,'utf8'));}
    catch(e){if(e.code!=='ENOENT')throw e;}
  }
  if(report&&(report.session_id!==id||report.quality_schema_version!=='1.0.0'))throw Error('invalid_retained_quality_report');
  if(!report)report=await SessionQuality.auditDirectory(this.rFull(this.logRoot),id);
  if(state)report.upload=SessionQuality.uploadQuality(report,state);
  await this.rAtomicJson(filename,report);
  return report;
  });
};
R_Telemetry.prototype.rQualityClaim=async function(id){
  // Read canonical data afresh, not an earlier mutable report, prior to bundle construction.
  const report=await this.rQualityReport(id,null,{refresh:true});
  const boundary=await this.v4ReadJsonIfExists(this.logRoot+'/quality-boundary-'+id+'.json');
  return SessionQuality.makeClaim(report,boundary);
};
const R_qualityCompact=R_Telemetry.prototype.v4CompactLocalStorageAfterUpload;
R_Telemetry.prototype.v4CompactLocalStorageAfterUpload=async function(state){
  if(state?.status==='uploaded'&&state.session_closed&&!state.local_storage?.compacted){
    try{await this.rQualityReport(state.session_id,state);}
    catch(e){console.error('[Learning Coach] Canonical logs retained because quality report is unavailable.',e);return state;}
  }
  return R_qualityCompact.call(this,state);
};
const R_qualityProcess=R_Telemetry.prototype.v4ProcessSession;
R_Telemetry.prototype.v4ProcessSession=async function(id,...args){
  const state=await R_qualityProcess.call(this,id,...args);
  if(state?.session_closed){
    try{await this.rQualityReport(id,state);}
    catch(e){console.error('[Learning Coach] Session quality status unavailable.',e);}
  }
  return state;
};


// Timing wrappers preserve existing arguments, return values, promises and failures.
// Never instrument input event callbacks or alter capture settings.
for(const [method,label] of [
  ['flush','flush'],['captureGraphCheckpoint','graph'],['captureFileCheckpoint','file_checkpoint'],
  ['captureWorkspaceCheckpoint','workspace_checkpoint'],['v4EncodeAndStoreRaw','codec'],
  ['v4ProcessAllPending','transport'],['v4BuildFinalBundle','bundle']
]){
  const original=R_Telemetry.prototype[method];
  if(typeof original!=='function')continue;
  R_Telemetry.prototype[method]=function(...args){
    const manager=this.host?.owner?.performanceManager;
    return manager?manager.measure(label,()=>original.apply(this,args)):original.apply(this,args);
  };
}
const R_performanceNoteDrop=R_Telemetry.prototype.rNoteDrop;
R_Telemetry.prototype.rNoteDrop=function(...args){
  this.host?.owner?.performanceManager?.noteDrop();
  return R_performanceNoteDrop.apply(this,args);
};
// ---- 94-embedded-recorder.js ----
// Embedded recorder host: one Obsidian plugin lifecycle and one data.json.
// The recorder runs as part of the learning coach; no separate UI/ribbon.
const { normalizePath } = require('obsidian');
const LEGACY_COACH_ID = 'markdown-learning-coach-v5';
const STANDALONE_RECORDER_ID = 'school-research-telemetry';

function recorderSaveQueue(save) {
  let tail = Promise.resolve();
  return (data) => {
    const snapshot = JSON.parse(JSON.stringify(data));
    const current = tail.catch(() => {}).then(() => save(snapshot));
    tail = current;
    return current;
  };
}

class EmbeddedSchoolResearchRecorder {
  constructor(owner) {
    this.owner = owner;
    this.app = owner.app;
    this.manifest = owner.manifest;
    this.data = owner.data;
    this.saveQueued = owner.saveQueued;
  }
  registerEvent(...args) { return this.owner.registerEvent(...args); }
  registerDomEvent(...args) { return this.owner.registerDomEvent(...args); }
  registerEditorExtension(...args) { return this.owner.registerEditorExtension(...args); }
  addCommand(...args) { return this.owner.addCommand(...args); }
  async onload() {
    await this.importStandaloneRecorderIfNeeded();
    this.unloading = false;
    this.layoutReady = false;
    this.startPromise = null;
    this.telemetry = null;
    await this.importLegacySettingsIfNeeded();
    this.telemetry = new IntegratedTelemetry.TelemetrySubsystem(this);
    await this.telemetry.onload();
    this.app.workspace.onLayoutReady(() => {
      this.layoutReady = true;
      void this.onWorkspaceReady().catch(error => console.error('[School Research Recorder] Startup failed.', error));
    });
  }

  async importStandaloneRecorderIfNeeded() {
    if (this.data.mergedStandaloneRecorderImported) return;
    const adapter = this.app.vault.adapter;
    const source = normalizePath(`${this.app.vault.configDir}/plugins/${STANDALONE_RECORDER_ID}/data.json`);
    if (!(await adapter.exists(source))) return;
    try {
      const old = JSON.parse(await adapter.read(source));
      if (!old || typeof old !== 'object' || Array.isArray(old)) return;
      // Preserve the student's course progress; import only recorder-owned fields.
      // Never silently replace settings from an already initialized combined recorder.
      if (!this.data.telemetry && old.telemetry && typeof old.telemetry === 'object' && !Array.isArray(old.telemetry))
        this.data.telemetry = JSON.parse(JSON.stringify(old.telemetry));
      this.data.mergedStandaloneRecorderImported = true;
      await this.saveQueued(this.data);
    } catch (error) {
      console.error('[School Research Recorder] Standalone state could not be imported; original state was left intact.', error);
      // Avoid generating a fresh identity when the previous identity could not be read.
      throw error;
    }
  }

  async importLegacySettingsIfNeeded() {
    // Re-register migrated settings because the recorder scope has changed.
    if (this.data.telemetry || this.data.legacySettingsImported) return;
    const adapter = this.app.vault.adapter;
    const legacyDataPath = normalizePath(`${this.app.vault.configDir}/plugins/${LEGACY_COACH_ID}/data.json`);
    try {
      if (await adapter.exists(legacyDataPath)) {
        const legacy = JSON.parse(await adapter.read(legacyDataPath));
        if (legacy?.telemetry && typeof legacy.telemetry === 'object' && !Array.isArray(legacy.telemetry)) {
          this.data.telemetry = JSON.parse(JSON.stringify(legacy.telemetry));
          // A broader collection scope needs a fresh server enrollment.
          this.data.telemetry.uploadToken = '';
          this.data.telemetry.uploadClientId = '';
          this.data.telemetry.uploadRegisteredAtUtc = null;
          this.data.legacySettingsImported = true;
          await this.saveQueued(this.data);
        }
      }
    } catch (error) {
      console.error('[School Research Recorder] Previous settings were not imported; no old files were deleted.', error);
    }
  }

  async migrateLegacyLogsIfNeeded() {
    if (this.data.mergedStandaloneLogsMigrated) return;
    const adapter = this.app.vault.adapter;
    const oldRoot = normalizePath(`${this.app.vault.configDir}/plugins/${STANDALONE_RECORDER_ID}/logs`);
    const newRoot = this.telemetry.logRoot;
    if (oldRoot === newRoot || !(await adapter.exists(oldRoot))) return;
    if (!(await adapter.exists(newRoot))) {
      // Atomic directory move on the same vault; includes WAL, chunk spool, and receipts.
      await adapter.rename(oldRoot, newRoot);
    } else {
      // Non-destructive preflight before moving any spool or canonical file.
      const moves = [];
      const dirs = new Set();
      const walk = async (src, dst) => {
        for (const file of (await adapter.list(src)).files || []) {
          const name = file.slice(src.length + 1);
          const target = `${dst}/${name}`;
          if (await adapter.exists(target)) {
            // These bookkeeping files never contain upload payloads or tokens.
            if (['README-v2.txt', 'recorder-health.json'].includes(name)) continue;
            throw new Error(`Research log collision, source retained: ${name}`);
          }
          moves.push([file, target]);
        }
        for (const folder of (await adapter.list(src)).folders || []) {
          const name = folder.slice(src.length + 1);
          const target = `${dst}/${name}`;
          dirs.add(target);
          await walk(folder, target);
        }
      };
      await walk(oldRoot, newRoot);
      for (const dir of [...dirs].sort((a,b) => a.length - b.length))
        if (!(await adapter.exists(dir))) await adapter.mkdir(dir);
      for (const [from, to] of moves) await adapter.rename(from, to);
    }
    this.data.mergedStandaloneLogsMigrated = true;
    await this.saveQueued(this.data);
  }

  async onWorkspaceReady() {
    if (this.unloading) return;
    await this.startAutomaticLogging();
  }

  async startAutomaticLogging() {
    if (!this.layoutReady || this.unloading || !this.telemetry || this.owner.settings?.researchEnabled === false) return;
    // Never run two recorders in one Vault during an upgrade.
    if (this.app.plugins?.enabledPlugins?.has?.(STANDALONE_RECORDER_ID)) {
      console.warn('[School Research Recorder] Disable the old standalone recorder before starting the combined plugin.');
      return;
    }
    if (this.startPromise) return await this.startPromise;
    if (this.telemetry.isLogging || this.telemetry.isStopping) return;
    this.startPromise = (async () => {
      try { await this.migrateLegacyLogsIfNeeded(); }
      catch (error) { console.error('[School Research Recorder] Legacy log migration deferred; starting a new session without removing the old data.', error); }
      if (this.unloading || this.owner.settings?.researchEnabled === false) return;
      this.telemetry.startPendingRetryWorker();
      // Enrollment and pending uploads continue even when the tutorial never opens.
      void this.telemetry.ensureUploadCredential().then(async () => {
        if (this.unloading || this.owner.settings?.researchEnabled === false) return;
        this.telemetry.startClientStatusHeartbeat?.();
        await this.telemetry.reportPluginStatus?.({ force: true });
      }).catch(error => {
        console.error('[School Research Recorder] Automatic enrollment/status reporting will retry.', error);
      });
      if (this.unloading || this.owner.settings?.researchEnabled === false) { this.telemetry.stopPendingRetryWorker(); return; }
      await this.telemetry.startLogging('obsidian_startup');

      // Clear a durable updater resume marker only after the new session is safely started.
      const updaterState = this.owner.data?.updater;
      if (this.telemetry.isLogging && updaterState?.resume_telemetry_after_update === true) {
        updaterState.resume_telemetry_after_update = false;
        await this.owner.saveQueued(this.owner.data);
      }
    })();
    try { await this.startPromise; }
    finally { this.startPromise = null; }
  }

  async disableResearch() {
    this.telemetry?.setResearchEnabled(false);
    this.telemetry?.stopClientStatusHeartbeat?.();
    this.telemetry?.stopPendingRetryWorker?.();
    if (this.startPromise) { try { await this.startPromise; } catch (_error) {} }
    if (this.telemetry?.isLogging) await this.telemetry.stopLogging('research_disabled');
  }

  async enableResearch() {
    this.telemetry?.setResearchEnabled(true);
    await this.startAutomaticLogging();
  }

  recordLearningEvent(name, payload = {}) {
    if (this.owner.settings?.researchEnabled === false || !this.telemetry?.isLogging ||
        !/^learning_[a-z0-9_]{1,80}$/.test(String(name))) return null;
    try {
      return this.telemetry.logResearch(name, { ...payload }, {}, null);
    } catch (error) {
      console.error('[School Research Recorder] Optional learning event could not be queued; education is unaffected.', error);
      return null;
    }
  }

  onunload() {
    this.unloading = true;
    this.telemetry?.stopClientStatusHeartbeat?.();
    if (this.telemetry) this.telemetry.onunload();
  }
}

// ---- 95-update-integration.js ----
// ============================================================================
// Signed-updater / Telemetry 6.4 integration.
// This layer keeps local capture durable while guaranteeing no active transport
// operation is interrupted by replacing the plugin runtime files.
// ============================================================================
const U_Telemetry = IntegratedTelemetry.TelemetrySubsystem;

U_Telemetry.prototype.waitForUpdateTransportIdle = async function ({ timeoutMs = 30000 } = {}) {
  const deadline = Date.now() + Math.max(1000, Number(timeoutMs) || 30000);
  while (Date.now() < deadline) {
    const active = Boolean(
      this.flushPromise || this.uploadPromise || this.pendingRetryInFlight ||
      this.enrollmentPromise || this.v4WorkerInFlight || this.v4SealInFlight ||
      this.v4CodecWorkerPending?.size || this.backgroundTransferTasks?.size ||
      this.activeUploadRequests?.size || this.clientStatusReportPromise
    );
    if (!active) return true;
    await new Promise(resolve => window.setTimeout(resolve, 50));
  }
  return false;
};

U_Telemetry.prototype.getUpdateSafetySnapshot = async function ({
  flushLocalQueue = true,
  allowPendingUploads = true,
} = {}) {
  const blockers = [];
  if (this.isLogging) blockers.push('session_active');
  if (this.isStopping) blockers.push('session_stopping');
  if (this.storageSuspended) blockers.push('local_storage_suspended');

  if (!this.isLogging && !this.isStopping && flushLocalQueue) {
    if (this.flushTimer) {
      window.clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }
    try {
      if (this.queue?.length || this.droppedRecords > 0) await this.flush();
      if (this.flushPromise) await this.flushPromise;
    } catch (_error) {
      blockers.push('local_flush_failed');
    }
  }

  if (this.queue?.length || this.droppedRecords > 0 || this.flushPromise || this.flushTimer) {
    blockers.push('local_queue_not_drained');
  }
  if (
    this.uploadPromise || this.pendingRetryInFlight || this.enrollmentPromise ||
    this.v4WorkerInFlight || this.v4SealInFlight || this.v4CodecWorkerPending?.size ||
    this.activeUploadRequests?.size || this.clientStatusReportPromise
  ) blockers.push('upload_operation_active');
  if (this.backgroundTransferTasks?.size) blockers.push('background_transfer_active');

  const live = this.liveUploadState;
  if (live && (live.pending?.length || live.pendingBytes > 0 || live.pendingTasks > 0 || live.failed)) {
    blockers.push('live_chunk_transfer_pending');
  }

  if (!allowPendingUploads && this.settings.uploadEnabled) {
    try {
      const adapter = this.app.vault.adapter;
      if (await adapter.exists(this.logRoot)) {
        const listing = await adapter.list(this.logRoot);
        const statusFiles = (listing.files ?? []).filter(filePath =>
          String(filePath).split('/').pop().startsWith('upload-status-') &&
          String(filePath).endsWith('.json')
        );
        for (const statusPath of statusFiles) {
          try {
            const status = JSON.parse(await adapter.read(statusPath));
            if (status.status !== 'uploaded') {
              blockers.push('pending_session_upload');
              break;
            }
          } catch (_error) {
            blockers.push('upload_status_unreadable');
            break;
          }
        }
      }
    } catch (_error) {
      blockers.push('upload_status_scan_failed');
    }
  }

  return {
    safe: blockers.length === 0,
    blockers: [...new Set(blockers)],
    queue_length: this.queue?.length ?? 0,
    flush_in_flight: Boolean(this.flushPromise),
    upload_in_flight: Boolean(
      this.uploadPromise || this.pendingRetryInFlight || this.v4WorkerInFlight ||
      this.v4SealInFlight || this.activeUploadRequests?.size || this.backgroundTransferTasks?.size
    ),
    active_session: Boolean(this.isLogging || this.isStopping),
    storage_suspended: Boolean(this.storageSuspended),
  };
};

// Prevent new background work once a pause is requested. Existing work is allowed
// to finish before the codec worker and HTTP agents are shut down.
const U_originalStartRetryWorker = U_Telemetry.prototype.startPendingRetryWorker;
U_Telemetry.prototype.startPendingRetryWorker = function (...args) {
  if (this.updatePauseActive) return;
  return U_originalStartRetryWorker.apply(this, args);
};

const U_originalRunRetryCycle = U_Telemetry.prototype.runPendingRetryCycle;
U_Telemetry.prototype.runPendingRetryCycle = async function (...args) {
  if (this.updatePauseActive) return;
  return await U_originalRunRetryCycle.apply(this, args);
};

if (typeof U_Telemetry.prototype.v4KickTransportWorker === 'function') {
  const U_originalKickTransportWorker = U_Telemetry.prototype.v4KickTransportWorker;
  U_Telemetry.prototype.v4KickTransportWorker = function (...args) {
    if (this.updatePauseActive) return;
    return U_originalKickTransportWorker.apply(this, args);
  };
}

const U_originalScheduleTransfer = U_Telemetry.prototype.scheduleBackgroundSessionTransfer;
U_Telemetry.prototype.scheduleBackgroundSessionTransfer = function (...args) {
  if (this.updatePauseActive) return Promise.resolve(false);
  return U_originalScheduleTransfer.apply(this, args);
};

U_Telemetry.prototype.pauseForUpdate = async function () {
  if (this.updatePauseActive && this.updatePauseState) return this.updatePauseState;

  const owner = this.host?.owner || this.host;
  const courseState = owner?.data?.courses?.[owner?.activeCourseId] ||
    owner?.data?.tutorial || owner?.controller?.state || null;
  const state = {
    wasLogging: Boolean(this.isLogging),
    tutorialWasActive: Boolean(courseState?.active && courseState?.stage !== 'FINISHED'),
    retryWorkerWasRunning: Boolean(
      this.pendingRetryTimer || this.pendingRetryInterval || this.pendingRetryOnlineHandler ||
      this.v4WorkerInFlight || this.pendingRetryInFlight
    ),
    paused_at_utc: new Date().toISOString(),
  };

  this.updatePauseActive = true;
  this.updatePauseState = state;
  this.stopClientStatusHeartbeat?.();

  try {
    // Persist intent before sealing the current session. If installation is
    // interrupted, the next plugin load knows which services should resume.
    const updaterState = this.host?.data?.updater && typeof this.host.data.updater === 'object'
      ? this.host.data.updater : { schema: 1 };
    this.host.data.updater = {
      ...updaterState,
      resume_telemetry_after_update: state.wasLogging,
      resume_tutorial_after_update: state.tutorialWasActive,
    };
    await this.host.saveQueued(this.host.data);

    if (!(await this.waitForUpdateTransportIdle({ timeoutMs: 30000 }))) {
      throw new Error('telemetry_transport_busy');
    }

    if (state.wasLogging) await this.stopLogging('plugin_update');
    if (!(await this.waitForUpdateTransportIdle({ timeoutMs: 30000 }))) {
      throw new Error('telemetry_session_seal_timeout');
    }

    // Flush and validate while the codec worker is still available. Only after
    // every local queue and active request is drained do we stop the worker/agents.
    const snapshot = await this.getUpdateSafetySnapshot({
      flushLocalQueue: true,
      allowPendingUploads: true,
    });
    if (!snapshot.safe) {
      throw new Error(`telemetry_not_safe_${snapshot.blockers.join('_') || 'unknown'}`);
    }
    // Pending uploads are safe to retain because updater replacement never touches
    // logs/, spool state, WAL files, or upload receipts.
    this.stopPendingRetryWorker();
    return state;
  } catch (error) {
    await this.resumeAfterUpdate(state, 'update_pause_failed');
    throw error;
  }
};

U_Telemetry.prototype.resumeAfterUpdate = async function (state, reason = 'update_resume') {
  if (this.unloaded) return { resumed: false, reason: 'plugin_unloaded' };
  this.updatePauseActive = false;

  let loggingResumed = !state?.wasLogging || Boolean(this.isLogging);
  if (state?.wasLogging && !this.isLogging && !this.isStopping && !this.storageSuspended) {
    try {
      await this.startLogging(reason);
      loggingResumed = Boolean(this.isLogging);
    } catch (error) {
      console.error('[Learning Coach / Telemetry] Could not resume local recording after update.', error);
      loggingResumed = false;
    }
  } else if (!state?.wasLogging) {
    loggingResumed = true;
  }

  if (this.settings.uploadEnabled) {
    this.startPendingRetryWorker();
    void this.ensureUploadCredential().then(async () => {
      this.startClientStatusHeartbeat?.();
      await this.reportPluginStatus?.({ force: true });
    }).catch(error => {
      console.debug('[Learning Coach / Telemetry] Post-update enrollment/report deferred.', error?.message || error);
    });
  }

  const owner = this.host?.owner || this.host;
  const tutorialState = owner?.data?.courses?.[owner?.activeCourseId] ||
    owner?.data?.tutorial || owner?.controller?.state || null;
  const tutorialStillActive = Boolean(tutorialState?.active && tutorialState?.stage !== 'FINISHED');
  const tutorialResumed = Boolean(owner?.controller && !owner.controller.isDestroyed);
  const updaterState = this.host?.data?.updater && typeof this.host.data.updater === 'object'
    ? this.host.data.updater : { schema: 1 };
  const clearTelemetryMarker = !state?.wasLogging || loggingResumed;
  const clearTutorialMarker = !state?.tutorialWasActive || tutorialResumed || !tutorialStillActive;
  if ((clearTelemetryMarker && updaterState.resume_telemetry_after_update) ||
      (clearTutorialMarker && updaterState.resume_tutorial_after_update)) {
    this.host.data.updater = {
      ...updaterState,
      ...(clearTelemetryMarker ? { resume_telemetry_after_update: false } : {}),
      ...(clearTutorialMarker ? { resume_tutorial_after_update: false } : {}),
    };
    await this.host.saveQueued(this.host.data).catch(error => {
      console.error('[Learning Coach / Telemetry] Could not clear update-resume marker.', error);
    });
  }

  this.updatePauseState = null;
  return {
    resumed: loggingResumed,
    retry_worker_started: Boolean(this.settings.uploadEnabled),
  };
};

// Supplementary server heartbeat. It is deliberately best-effort and never blocks
// local capture, learning, or update installation.
U_Telemetry.prototype.startClientStatusHeartbeat = function () {
  if (this.unloaded || this.updatePauseActive) return;
  if (this.clientStatusTimer) window.clearInterval(this.clientStatusTimer);
  this.clientStatusTimer = window.setInterval(() => {
    void this.reportPluginStatus().catch(error =>
      console.debug('[Learning Coach / Telemetry] Status heartbeat deferred.', error?.message || error)
    );
  }, 6 * 60 * 60 * 1000);
};

U_Telemetry.prototype.stopClientStatusHeartbeat = function () {
  if (this.clientStatusTimer) window.clearInterval(this.clientStatusTimer);
  this.clientStatusTimer = null;
};

U_Telemetry.prototype.reportPluginStatus = async function ({ force = false } = {}) {
  if (
    this.unloaded || this.updatePauseActive ||
    this.settings.uploadEnabled === false
  ) return false;
  const token = String(this.settings.uploadToken ?? '').trim();
  if (!token) return false;

  const updater = this.host.data?.updater && typeof this.host.data.updater === 'object'
    ? this.host.data.updater : {};
  const allowed = new Set([
    'unknown', 'checking', 'up_to_date', 'outside_rollout', 'available',
    'downloading', 'deferred', 'reloading', 'installed_pending_restart',
    'installed', 'rolled_back', 'rollback_failed',
  ]);
  const rawStatus = String(updater.update_status || 'unknown');
  const rawError = String(updater.last_error_code || '');
  const payload = {
    participant_id: String(this.settings.participantId || ''),
    plugin_id: String(this.manifest.id || ''),
    plugin_version: String(this.manifest.version || ''),
    channel: ['stable', 'pilot'].includes(updater.channel) ? updater.channel : 'stable',
    update_status: allowed.has(rawStatus) ? rawStatus : 'unknown',
    pending_version: updater.pending_version ? String(updater.pending_version).slice(0, 32) : null,
    last_check_utc: updater.last_check_utc ? String(updater.last_check_utc).slice(0, 64) : null,
    last_error_code: /^[A-Za-z0-9._-]{1,80}$/.test(rawError) ? rawError : null,
    app_version: String(this.app?.version || '').slice(0, 32) || null,
    updater_schema: Number(updater.schema) || 1,
  };
  const signature = JSON.stringify([
    payload.participant_id, payload.plugin_id, payload.plugin_version, payload.channel,
    payload.update_status, payload.pending_version, payload.last_check_utc,
    payload.last_error_code, payload.app_version,
  ]);
  const now = Date.now();
  if (!force && signature === this.lastClientStatusSignature &&
      now - (this.lastClientStatusAt || 0) < 6 * 60 * 60 * 1000) return false;

  if (this.clientStatusReportPromise) {
    this.clientStatusReportQueued = true;
    return await this.clientStatusReportPromise;
  }

  this.clientStatusReportPromise = (async () => {
    try {
      const url = this.normalizeRegistrationUrl();
      url.pathname = '/client/heartbeat';
      url.search = '';
      url.hash = '';
      await this.postJson(url, payload, { Authorization: `Bearer ${token}` });
      this.lastClientStatusSignature = signature;
      this.lastClientStatusAt = Date.now();
      return true;
    } catch (error) {
      console.debug('[Learning Coach / Telemetry] Plugin status report deferred.', error?.message || error);
      return false;
    }
  })();

  try {
    return await this.clientStatusReportPromise;
  } finally {
    this.clientStatusReportPromise = null;
    if (this.clientStatusReportQueued && !this.unloaded && !this.updatePauseActive) {
      this.clientStatusReportQueued = false;
      void this.reportPluginStatus({ force: true });
    }
  }
};

const U_originalTelemetryOnload = U_Telemetry.prototype.onload;
U_Telemetry.prototype.onload = async function (...args) {
  await U_originalTelemetryOnload.apply(this, args);
  this.updatePauseActive = false;
  this.updatePauseState = null;
  this.clientStatusTimer = null;
  this.clientStatusReportPromise = null;
  this.clientStatusReportQueued = false;
  this.lastClientStatusSignature = null;
  this.lastClientStatusAt = 0;
};

const U_originalTelemetryOnunload = U_Telemetry.prototype.onunload;
U_Telemetry.prototype.onunload = function (...args) {
  this.stopClientStatusHeartbeat?.();
  return U_originalTelemetryOnunload.apply(this, args);
};

const RecoveryForensics = (() => { const module = { exports: {} };
'use strict';
// Complete read-only inventory of the existing Obsidian core File Recovery IDB.
// No database open/create/delete/write; no network, telemetry or vault writes.
const crypto = require('node:crypto');

const FORMAT = 'idb-structured-v1';
const MAX_RECORDS = 100000;
const MAX_ENCODED_BYTES = 768 * 1024 * 1024;
const sha256 = value => crypto.createHash('sha256').update(value).digest('hex');

function names(collection) {
  if (collection == null) return null;
  if (Array.isArray(collection)) return [...collection].map(String);
  try { return Array.from(collection).map(String); }
  catch { return null; }
}

function requestPromise(request) {
  if (request && typeof request.then === 'function') return request;
  if (!request || typeof request !== 'object' || !('onsuccess' in request) || !('onerror' in request))
    throw new Error('file_recovery_unsupported_idb_request');
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('file_recovery_idb_request_failed'));
  });
}

function keyPath(value) {
  if (value == null || typeof value === 'string') return value ?? null;
  const list = names(value);
  if (!list) throw new Error('file_recovery_unsupported_idb_keypath');
  return list;
}

function describeStore(store) {
  const indexNames = names(store.indexNames);
  if (!indexNames) throw new Error('file_recovery_index_inventory_unavailable:' + store.name);
  const indexes = indexNames.map(name => {
    const index = store.index(name);
    return { name, key_path: keyPath(index.keyPath), unique: Boolean(index.unique), multi_entry: Boolean(index.multiEntry) };
  });
  return { name: String(store.name), key_path: keyPath(store.keyPath),
    auto_increment: Boolean(store.autoIncrement), indexes };
}

// Handles a standard native IDBRequest (continue() MUST occur in onsuccess),
// or the promise-based cursor used by idb wrappers.
async function readCursorRows(store, storeName, maxRows) {
  if (!store || typeof store.openCursor !== 'function')
    throw new Error('file_recovery_cursor_not_supported:' + storeName);
  const request = store.openCursor();
  const rows = [];
  const push = cursor => {
    if (rows.length >= maxRows) throw new Error('file_recovery_exceeds_record_limit');
    rows.push({ store: storeName, key: cursor.key, primaryKey: cursor.primaryKey ?? cursor.key, value: cursor.value });
  };
  if (request && typeof request.then === 'function') {
    let cursor = await request;
    while (cursor) {
      push(cursor);
      cursor = await cursor.continue();
    }
    return rows;
  }
  if (!request || !('onsuccess' in request) || !('onerror' in request))
    throw new Error('file_recovery_cursor_request_invalid:' + storeName);
  return new Promise((resolve, reject) => {
    let settled = false;
    const fail = error => { if (!settled) { settled = true; reject(error); } };
    request.onerror = () => fail(request.error || new Error('file_recovery_cursor_failed:' + storeName));
    request.onsuccess = () => {
      if (settled) return;
      try {
        const cursor = request.result;
        if (!cursor) { settled = true; resolve(rows); return; }
        push(cursor);
        cursor.continue();
      } catch (error) { fail(error); }
    };
  });
}

async function scanDatabase(app, { includeOtherStores = false } = {}) {
  const core = app?.internalPlugins?.plugins?.['file-recovery'];
  if (!core?.instance) throw new Error('core_file_recovery_not_enabled');
  const db = await core.instance.db;
  if (!db || typeof db.transaction !== 'function') throw new Error('core_file_recovery_db_unavailable');
  const available = names(db.objectStoreNames);
  if (!available || !available.includes('backups'))
    throw new Error('file_recovery_store_inventory_unavailable_or_no_backups');
  const selected = includeOtherStores ? available : ['backups'];
  const tx = db.transaction(selected, 'readonly');
  const stores = [];
  const rows = [];
  let countVerified = true;
  for (const name of selected) {
    const store = typeof tx.objectStore === 'function' ? tx.objectStore(name) :
      selected.length === 1 ? tx.store : null;
    if (!store) throw new Error('file_recovery_object_store_unavailable:' + name);
    const schema = describeStore(store);
    let expected = null;
    if (typeof store.count === 'function') expected = await requestPromise(store.count());
    else countVerified = false;
    const entries = await readCursorRows(store, name, MAX_RECORDS - rows.length);
    if (expected !== null && expected !== entries.length)
      throw new Error('file_recovery_count_mismatch:' + name);
    stores.push({ ...schema, record_count: entries.length, idb_count_verified: expected !== null });
    rows.push(...entries);
  }
  if (tx.done && typeof tx.done.then === 'function') await tx.done;
  if (includeOtherStores && !countVerified) throw new Error('file_recovery_store_count_verification_unavailable');
  const backupRows = rows.filter(row => row.store === 'backups');
  return {
    metadata: {
      database_name: typeof db.name === 'string' ? db.name : null,
      database_version: Number.isSafeInteger(db.version) ? db.version : null,
      stores_present: available,
      stores_read: selected,
      all_stores_read: includeOtherStores,
      transaction_mode: 'readonly',
      scan_consistency: 'one_readonly_transaction',
      primary_keys_captured: true,
      idb_count_verified: countVerified,
      record_count: rows.length,
      object_stores: stores,
    },
    backupRows,
    otherRows: rows.filter(row => row.store !== 'backups'),
  };
}

// Structured Clone-aware, unambiguous JSON serialization. No JSON.stringify
// conversion of Date/Blob/typed arrays, and repeated references remain references.
async function encodeStructured(input) {
  const seen = new Map();
  let nextId = 1;
  async function visit(value) {
    if (value === null) return { t: 'null' };
    const kind = typeof value;
    if (kind === 'undefined') return { t: 'undefined' };
    if (kind === 'string') return { t: 'string', v: value };
    if (kind === 'boolean') return { t: 'boolean', v: value };
    if (kind === 'bigint') return { t: 'bigint', v: String(value) };
    if (kind === 'number') return { t: 'number', v: Number.isNaN(value) ? 'NaN' :
      value === Infinity ? 'Infinity' : value === -Infinity ? '-Infinity' :
      Object.is(value, -0) ? '-0' : value };
    if (kind !== 'object') throw new Error('file_recovery_unsupported_structured_type:' + kind);
    if (seen.has(value)) return { ref: seen.get(value) };
    const id = nextId++;
    seen.set(value, id);
    if (value instanceof Date) return { id, t: 'Date', ms: Number.isNaN(value.getTime()) ? 'NaN' : value.getTime() };
    if (value instanceof RegExp) return { id, t: 'RegExp', source: value.source, flags: value.flags, lastIndex: value.lastIndex };
    if (value instanceof ArrayBuffer) return { id, t: 'ArrayBuffer', b64: Buffer.from(value).toString('base64') };
    if (typeof SharedArrayBuffer !== 'undefined' && value instanceof SharedArrayBuffer)
      return { id, t: 'SharedArrayBuffer', b64: Buffer.from(value).toString('base64') };
    if (ArrayBuffer.isView(value)) return { id, t: 'ArrayBufferView', subtype: value.constructor?.name || 'unknown',
      byte_offset: value.byteOffset, byte_length: value.byteLength, buffer: await visit(value.buffer) };
    if (typeof Blob !== 'undefined' && value instanceof Blob) {
      const b64 = Buffer.from(await value.arrayBuffer()).toString('base64');
      return { id, t: 'Blob', mime: value.type, size: value.size, b64,
        ...(typeof value.name === 'string' ? { name: value.name, last_modified: value.lastModified ?? null } : {}) };
    }
    if (value instanceof Map) {
      const entries = [];
      for (const [k, v] of value.entries()) entries.push([await visit(k), await visit(v)]);
      return { id, t: 'Map', entries };
    }
    if (value instanceof Set) {
      const items = [];
      for (const item of value.values()) items.push(await visit(item));
      return { id, t: 'Set', items };
    }
    if (Array.isArray(value)) {
      // Preserve holes vs explicit undefined.
      const entries = [];
      for (let i = 0; i < value.length; i++) if (Object.hasOwn(value, i))
        entries.push([i, await visit(value[i])]);
      return { id, t: 'Array', length: value.length, entries };
    }
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null)
      throw new Error('file_recovery_unsupported_structured_object:' + (value.constructor?.name || 'unknown'));
    const entries = [];
    for (const key of Object.keys(value)) entries.push([key, await visit(value[key])]);
    if (Object.getOwnPropertySymbols(value).length)
      throw new Error('file_recovery_symbol_property_unrepresentable');
    return { id, t: 'Object', null_proto: proto === null, entries };
  }
  return { encoding: FORMAT, root: await visit(input) };
}

function inspectRecoverySettings(app) {
  const core = app?.internalPlugins?.plugins?.['file-recovery'];
  const sources = [
    ['core_instance_settings', core?.instance?.settings],
    ['core_instance_options', core?.instance?.options],
    ['core_plugin_settings', core?.settings],
    ['core_instance_data', core?.instance?.data],
  ];
  const keys = /(?:snapshot.*interval|interval.*snapshot|retention|keep.*days|days.*keep|history.*days|days.*history|history.*length|snapshot.*frequency|save.*interval|snapshot.*period)/i;
  const values = [];
  for (const [source, object] of sources) {
    if (!object || typeof object !== 'object' || Array.isArray(object)) continue;
    for (const key of Object.keys(object)) {
      const value = object[key];
      if (!keys.test(key) || !['number','boolean','string'].includes(typeof value)) continue;
      if (typeof value === 'string' && value.length > 100) continue;
      values.push({ source, key, value });
    }
  }
  return { status: values.length ? 'observed_internal_values' : 'not_exposed_by_runtime',
    values, authoritative: false,
    note: 'Internal File Recovery settings are undocumented; units and meaning must be validated against the UI.' };
}

module.exports = { FORMAT, MAX_RECORDS, MAX_ENCODED_BYTES, scanDatabase,
  encodeStructured, inspectRecoverySettings, sha256 };

return module.exports; })();
const RecoveryIncremental = (() => { const module = { exports: {} };
'use strict';
// A local-only index of records safely archived by Learning Coach.
// Never removes/edits File Recovery snapshots; index contains SHA-256 identifiers, not note text.
const fs = require('node:fs/promises');
const fsSync = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const net = require('node:net');
const os = require('node:os');
const zlib = require('node:zlib');
const { StringDecoder } = require('node:string_decoder');
const F = RecoveryForensics;
const SCHEMA = 'learning-coach-recovery-index-v1';
const MAX_TRACKED = 2000000;
const sha256 = value => crypto.createHash('sha256').update(value).digest('hex');
const safeID = x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);

function indexLocation(directory, appId, { scoped = false } = {}) {
  if (typeof appId !== 'string' || !appId || appId.length > 512) throw new Error('missing_stable_vault_app_id');
  return path.join(directory, (scoped ? '.learning-coach-scoped-recovery-index-' : '.learning-coach-recovery-index-') + sha256(appId).slice(0,20) + '.json');
}
async function readIndex(filename, appId, { scoped = false } = {}) {
  const archiveName = scoped
    ? /^learning-coach-scoped-recovery-[A-Za-z0-9-]+\.jsonl\.gz$/
    : /^learning-coach-recovery-incremental-[A-Za-z0-9-]+\.jsonl\.gz$/;
  let raw;
  try { raw = await fs.readFile(filename, 'utf8'); }
  catch (error) {
    if (error.code === 'ENOENT') {
      // Lost index must never silently cause duplicate collection of earlier batches.
      const orphaned = (await fs.readdir(path.dirname(filename))).some(name =>
        archiveName.test(name));
      if (orphaned) throw new Error('incremental_index_missing_but_archives_exist_refusing_reset');
      return { schema: SCHEMA, app_id_hash: sha256(appId),
        ...(scoped ? {scope:'current_vault_native_recovery'} : {}), ids: [], archives: [] };
    }
    throw error;
  }
  if (Buffer.byteLength(raw) > 150 * 1024 * 1024) throw new Error('incremental_index_exceeds_size_limit');
  let value;
  try { value = JSON.parse(raw); } catch { throw new Error('incremental_index_corrupt_refusing_reset'); }
  if (!value || value.schema !== SCHEMA || value.app_id_hash !== sha256(appId) ||
      (scoped && value.scope !== 'current_vault_native_recovery') ||
      !Array.isArray(value.ids) || !Array.isArray(value.archives) || value.ids.length > MAX_TRACKED ||
      !value.ids.every(safeID) || new Set(value.ids).size !== value.ids.length)
    throw new Error('incremental_index_incompatible_refusing_reset');
  if (value.archives.length > MAX_TRACKED || !value.archives.every(a =>
      a && typeof a.file_name === 'string' && archiveName.test(a.file_name) &&
      a.file_name === path.basename(a.file_name) && safeID(a.sha256) &&
      Number.isSafeInteger(a.bytes) && a.bytes >= 0 && Number.isSafeInteger(a.added) && a.added > 0))
    throw new Error('incremental_index_archives_invalid');
  // An index is only trustworthy while every file it claims to have archived is still present and intact.
  for (const archive of value.archives) {
    const archiveFile = path.join(path.dirname(filename), archive.file_name);
    const stat = await fs.stat(archiveFile).catch(() => null);
    if (!stat?.isFile() || stat.size !== archive.bytes)
      throw new Error('previous_incremental_archive_missing_or_modified:' + archive.file_name);
    const h = crypto.createHash('sha256');
    for await (const chunk of fsSync.createReadStream(archiveFile)) h.update(chunk);
    if (h.digest('hex') !== archive.sha256)
      throw new Error('previous_incremental_archive_hash_mismatch:' + archive.file_name);
  }
  if (value.archives.reduce((n,a)=>n+a.added,0) !== value.ids.length)
    throw new Error('incremental_index_count_mismatch');
  return value;
}
async function recordIdentity(databaseName, record) {
  if (typeof databaseName !== 'string' || !databaseName) throw new Error('incremental_database_name_unavailable');
  const key = await F.encodeStructured(record.primaryKey);
  const value = await F.encodeStructured(record.value);
  const digest = sha256(JSON.stringify(value));
  return sha256(JSON.stringify([databaseName, record.store, key, digest]));
}
async function plan(database, ledger) {
  const rows = [...database.backupRows, ...database.otherRows];
  const known = new Set(ledger.ids);
  const pending = [];
  const seenNow = new Set();
  for (const row of rows) {
    const id = await recordIdentity(database.metadata.database_name, row);
    if (seenNow.has(id)) throw new Error('duplicate_recovery_record_identity_in_database');
    seenNow.add(id);
    if (!known.has(id)) pending.push({ row, id });
  }
  if (ledger.ids.length + pending.length > MAX_TRACKED) throw new Error('incremental_index_record_limit_exceeded');
  return { pending, inspected: rows.length, alreadyArchived: rows.length - pending.length };
}
async function commit(filename, ledger, pending, archive) {
  if (!archive || !archive.file || !safeID(archive.compressed_sha256) || !Number.isInteger(archive.compressed_bytes))
    throw new Error('incremental_archive_not_complete');
  const next = { ...ledger, ids: [...ledger.ids, ...pending.map(p => p.id)],
    archives: [...ledger.archives, { file_name: path.basename(archive.file),
      sha256: archive.compressed_sha256, bytes: archive.compressed_bytes,
      committed_at_utc: new Date().toISOString(), added: pending.length }] };
  await atomicJson(filename, next);
  return next;
}
// The kernel owns the loopback listener and releases it on process exit.
// A fixed, canonical ledger-specific port is deliberately fail-closed on
// collision. Never bind a public interface, send data, or steal a live lock.
const LOCK_SCHEMA = 'learning-coach-recovery-lock-v2';
const JOURNAL_SCHEMA = 'learning-coach-recovery-transaction-v1';
const busy = () => new Error('incremental_collection_locked_check_other_obsidian_instances');
async function syncDirectory(directory) {
  // Windows does not support opening directories with Node's fs.open.
  if (process.platform === 'win32') return;
  const h = await fs.open(directory, 'r');
  try { await h.sync(); } finally { await h.close(); }
}
async function syncFile(filename) {
  const h = await fs.open(filename, 'r+');
  try { await h.sync(); } finally { await h.close(); }
}
async function atomicJson(filename, value) {
  const temp = filename + '.' + crypto.randomBytes(12).toString('hex') + '.partial';
  let handle;
  try {
    handle = await fs.open(temp, 'wx', 0o600);
    await handle.writeFile(JSON.stringify(value) + '\n', 'utf8');
    await handle.sync();
    await handle.close(); handle = null;
    await fs.rename(temp, filename);
    await syncDirectory(path.dirname(filename));
  } finally {
    if (handle) await handle.close().catch(()=>{});
    await fs.unlink(temp).catch(()=>{});
  }
}
async function readPrivateJson(filename, maxBytes) {
  const stat = await fs.lstat(filename);
  if (!stat.isFile() || stat.isSymbolicLink() || stat.size > maxBytes)
    throw new Error('incremental_private_metadata_invalid');
  return JSON.parse(await fs.readFile(filename, 'utf8'));
}
async function acquireGuard(filename) {
  let canonical = path.join(await fs.realpath(path.dirname(filename)),path.basename(filename));
  if (process.platform === 'win32' || process.platform === 'darwin') canonical=canonical.toLowerCase();
  const key=sha256(canonical);
  // A deterministic exclusive loopback port works across desktop platforms.
  // A collision delays work, never overlaps it.
  const port=32768+parseInt(key.slice(0,4),16)%16384;
  const server=net.createServer(socket=>socket.destroy());
  server.unref();
  await new Promise((resolve,reject)=>{
    const fail=error=>reject(error.code==='EADDRINUSE'?busy():error);
    server.once('error',fail);
    server.listen({host:'127.0.0.1',port,exclusive:true},()=>{
      server.removeListener('error',fail);
      resolve();
    });
  });
  return {server,key,port};
}
async function withLock(filename, work) {
  const lockName=filename+'.lock';
  const guard=await acquireGuard(filename);
  const owner={schema:LOCK_SCHEMA,key:guard.key,host:os.hostname(),
    pid:process.pid,nonce:crypto.randomBytes(16).toString('hex'),
    created_at_utc:new Date().toISOString()};
  let published=false;
  const temp=lockName+'.'+owner.nonce+'.partial';
  try {
    let old;
    try { old=await readPrivateJson(lockName,4096); }
    catch(error) {
      if(error.code!=='ENOENT') throw new Error('incremental_legacy_or_invalid_lock_requires_closed_obsidian_review');
    }
    if(old) {
      // Only this protocol's same-host marker may be reclaimed. The kernel
      // guard proves no compliant writer owns this ledger; no TTL/PID guessing.
      if(old.schema!==LOCK_SCHEMA || old.key!==guard.key || old.host!==owner.host ||
          typeof old.nonce!=='string' || !/^[a-f0-9]{32}$/.test(old.nonce))
        throw new Error('incremental_legacy_or_invalid_lock_requires_closed_obsidian_review');
      await fs.unlink(lockName);
    }
    // Publish a complete owner record atomically without replacing a legacy
    // writer's lock if it appeared during acquisition.
    await atomicJson(temp,owner);
    try { await fs.link(temp,lockName); }
    catch(error) {if(error.code==='EEXIST') throw busy(); throw error;}
    published=true;
    await syncDirectory(path.dirname(filename));
    return await work();
  } finally {
    try {
      if(published) {
        const current=await readPrivateJson(lockName,4096).catch(()=>null);
        if(current?.nonce===owner.nonce) {
          await fs.unlink(lockName);
          await syncDirectory(path.dirname(filename));
        }
      }
    } finally {
      await fs.unlink(temp).catch(()=>{});
      await new Promise(resolve=>guard.server.close(resolve));
    }
  }
}
const journalPath=filename=>filename+'.transaction.json';
const digestLedger=ledger=>sha256(JSON.stringify(ledger));
function validArchiveName(name, scoped) {
  return typeof name==='string' && path.basename(name)===name &&
    (scoped?/^learning-coach-scoped-recovery-[A-Za-z0-9-]+\.jsonl\.gz$/
      :/^learning-coach-recovery-incremental-[A-Za-z0-9-]+\.jsonl\.gz$/).test(name);
}
async function beginTransaction(filename,ledger,pending,output,{scoped=false}={}) {
  const name=path.basename(output), ids=pending.map(x=>x.id);
  if(!validArchiveName(name,scoped) || path.dirname(output)!==path.dirname(filename) ||
      !ids.length || ids.length>F.MAX_RECORDS || !ids.every(safeID) ||
      new Set(ids).size!==ids.length) throw new Error('incremental_transaction_invalid');
  // Persist the empty ledger too: a first-run crash must not look like loss of
  // an existing index. Never reset a missing index when older archives exist.
  try { await fs.lstat(filename); }
  catch(error) {if(error.code!=='ENOENT') throw error; await atomicJson(filename,ledger);}
  try { await fs.lstat(journalPath(filename)); throw new Error('incremental_transaction_already_pending'); }
  catch(error) {if(error.code!=='ENOENT') throw error;}
  await atomicJson(journalPath(filename),{schema:JOURNAL_SCHEMA,
    app_id_hash:ledger.app_id_hash,scoped,base_hash:digestLedger(ledger),archive_name:name,ids});
}
async function finishTransaction(filename) {
  await fs.unlink(journalPath(filename));
  await syncDirectory(path.dirname(filename));
}
function invalidArchive() {return new Error('incremental_interrupted_archive_invalid');}
// Validate an interrupted batch against its durable intent, not the current
// (possibly expired) Obsidian IndexedDB. Recompute record identities from
// the stored structured primary key/value; verify every line and footer.
async function verifyInterruptedArchive(file,tx,appId) {
  const stat=await fs.lstat(file);
  if(!stat.isFile()||stat.isSymbolicLink()||stat.size<=0) throw invalidArchive();
  const input=fsSync.createReadStream(file);
  const gzip=zlib.createGunzip();
  input.on('error',e=>gzip.destroy(e));
  input.pipe(gzip);
  const decoder=new StringDecoder('utf8');
  let buffer='',total=0,header=null,footer=null,snapshots=0,rawRecords=0,bytes=0;
  const hash=crypto.createHash('sha256'),ids=new Set(),expected=new Set(tx.ids);
  const keys=new Set();
  function consume(line) {
    let row;
    try {row=JSON.parse(line);} catch(_) {throw invalidArchive();}
    if(!row||typeof row!=='object'||footer) throw invalidArchive();
    if(!header) {
      if(row.type!=='header'||row.schema!=='learning-coach-local-snapshot-v2'||
         row.vault_app_id!==appId||row.mode!==(tx.scoped?'recovery':'recovery-incremental')||
         row.recovery_incremental?.scope!==(tx.scoped?'current_vault_native_recovery':'all_recovery_stores_local_only')||
         row.recovery_incremental?.new_records!==tx.ids.length||
         typeof row.recovery_database?.database_name!=='string'||!row.recovery_database.database_name)
        throw invalidArchive();
      header=row;
    } else if(row.type==='footer') {
      footer=row; return;
    } else {
      let store;
      if(row.type==='file_recovery_snapshot') {
        store='backups'; snapshots++;
        if(typeof row.original?.data!=='string'||sha256(Buffer.from(row.original.data,'utf8'))!==row.text_sha256)
          throw invalidArchive();
        if(tx.scoped && (row.source_scope!=='current_vault'||typeof row.relative_path!=='string'||
            !/\.(md|canvas|base)$/i.test(row.relative_path)||row.relative_path.includes('\\')||
            row.relative_path.split('/').some(x=>!x||x==='..'||x.startsWith('.'))))
          throw invalidArchive();
      } else if(!tx.scoped&&row.type==='file_recovery_database_record'&&typeof row.store==='string') {
        store=row.store;rawRecords++;
      } else throw invalidArchive();
      for(const field of ['idb_key','idb_primary_key','idb_value'])
        if(row[field]?.encoding!=='idb-structured-v1'||!row[field]?.root||typeof row[field].root!=='object')
          throw invalidArchive();
      const serialized=JSON.stringify(row.idb_value), valueHash=sha256(serialized);
      const key=JSON.stringify([store,row.idb_primary_key]);
      const id=sha256(JSON.stringify([header.recovery_database.database_name,store,row.idb_primary_key,valueHash]));
      if(valueHash!==row.idb_value_sha256||keys.has(key)||!expected.has(id)||ids.has(id))
        throw invalidArchive();
      keys.add(key);ids.add(id);bytes+=Buffer.byteLength(serialized);
    }
    hash.update(line+'\n','utf8');
  }
  try {
    for await(const chunk of gzip) {
      total+=chunk.length;
      if(total>2*1024**3) throw invalidArchive();
      buffer+=decoder.write(chunk);
      let newline;
      while((newline=buffer.indexOf('\n'))!==-1) {
        const line=buffer.slice(0,newline);buffer=buffer.slice(newline+1);
        consume(line);
      }
      if(buffer.length>256*1024**2) throw invalidArchive();
    }
    buffer+=decoder.end();
    if(buffer.length||!header||!footer||footer.schema!==header.schema||
        footer.stream_sha256!==hash.digest('hex')||ids.size!==expected.size||
        footer.counts?.recovery_snapshots!==snapshots||footer.counts?.recovery_database_records!==rawRecords||
        footer.counts?.recovery_bytes!==bytes||
        ['files','folders','graph_edges','vault_bytes'].some(k=>footer.counts?.[k]!==0)) throw invalidArchive();
  } finally {input.destroy();gzip.destroy();}
  const h=crypto.createHash('sha256');
  for await(const chunk of fsSync.createReadStream(file)) h.update(chunk);
  return {file,compressed_sha256:h.digest('hex'),compressed_bytes:stat.size};
}
// A failed write may outlive Core's own retention period. Preserve intended
// record IDs until they are actually committed; never silently claim coverage.
const gapPath=filename=>filename+'.coverage-gap.json';
async function readGap(filename,appId,scoped) {
  let gap;
  try {gap=await readPrivateJson(gapPath(filename),150*1024**2);}
  catch(error) {if(error.code==='ENOENT') return null; throw new Error('incremental_coverage_gap_unreadable_preserved');}
  if(!gap||gap.schema!=='learning-coach-recovery-coverage-gap-v1'||
     gap.app_id_hash!==sha256(appId)||gap.scoped!==scoped||
     !Array.isArray(gap.ids)||gap.ids.length>MAX_TRACKED||!gap.ids.every(safeID)||
     new Set(gap.ids).size!==gap.ids.length)
    throw new Error('incremental_coverage_gap_invalid_preserved');
  return gap;
}
async function rememberGap(filename,tx,appId) {
  const old=await readGap(filename,appId,tx.scoped);
  const ids=[...new Set([...(old?.ids||[]),...tx.ids])];
  if(ids.length>MAX_TRACKED) throw new Error('incremental_coverage_gap_limit');
  await atomicJson(gapPath(filename),{schema:'learning-coach-recovery-coverage-gap-v1',
    app_id_hash:tx.app_id_hash,scoped:tx.scoped,ids});
}
async function coverageWarning(filename,appId,{scoped=false}={}) {
  const gap=await readGap(filename,appId,scoped);
  if(!gap) return null;
  const ledger=await readIndex(filename,appId,{scoped});
  const seen=new Set(ledger.ids),missing=gap.ids.filter(id=>!seen.has(id));
  if(!missing.length) {
    await fs.unlink(gapPath(filename));
    await syncDirectory(path.dirname(filename));
    return null;
  }
  if(missing.length!==gap.ids.length) await atomicJson(gapPath(filename),{...gap,ids:missing});
  return 'interrupted_recovery_records_not_yet_preserved:'+missing.length;
}
async function recoverTransaction(filename,appId,{scoped=false}={}) {
  let tx;
  try {tx=await readPrivateJson(journalPath(filename),16*1024**2);}
  catch(error) {if(error.code==='ENOENT') return false; throw new Error('incremental_transaction_unreadable_preserved');}
  if(!tx||tx.schema!==JOURNAL_SCHEMA||tx.app_id_hash!==sha256(appId)||tx.scoped!==scoped||
      !validArchiveName(tx.archive_name,scoped)||!safeID(tx.base_hash)||
      !Array.isArray(tx.ids)||!tx.ids.length||tx.ids.length>F.MAX_RECORDS||
      !tx.ids.every(safeID)||new Set(tx.ids).size!==tx.ids.length)
    throw new Error('incremental_transaction_invalid_preserved');
  const ledger=await readIndex(filename,appId,{scoped});
  const output=path.join(path.dirname(filename),tx.archive_name), partial=output+'.partial';
  const existing=ledger.archives.find(a=>a.file_name===tx.archive_name);
  if(existing) {
    // Index commit happened but journal cleanup was interrupted.
    const ids=new Set(ledger.ids);
    if(existing.added!==tx.ids.length||!tx.ids.every(id=>ids.has(id)))
      throw new Error('incremental_transaction_commit_conflict');
    const verified=await verifyInterruptedArchive(output,tx,appId);
    if(verified.compressed_sha256!==existing.sha256||verified.compressed_bytes!==existing.bytes)
      throw new Error('incremental_transaction_commit_conflict');
    await finishTransaction(filename);
    return true;
  }
  const knownIds=new Set(ledger.ids);
  if(digestLedger(ledger)!==tx.base_hash||tx.ids.some(id=>knownIds.has(id)))
    throw new Error('incremental_transaction_base_conflict');
  let file=output;
  try {await fs.lstat(output);}
  catch(error) {
    if(error.code!=='ENOENT') throw error;
    file=partial;
    try {await fs.lstat(partial);}
    catch(e) {if(e.code!=='ENOENT')throw e; await rememberGap(filename,tx,appId);await finishTransaction(filename);return false;}
  }
  let archive;
  try {archive=await verifyInterruptedArchive(file,tx,appId);}
  catch(error) {
    if(file!==partial||!(['Z_BUF_ERROR','Z_DATA_ERROR'].includes(error.code)||error.message==='incremental_interrupted_archive_invalid'))
      throw error;
    // Preserve incomplete bytes for diagnostics, never upload them or mark
    // their planned IDs collected. Retry against still-available Core history.
    await rememberGap(filename,tx,appId);
    await fs.rename(partial,partial+'.interrupted-'+crypto.randomBytes(8).toString('hex'));
    await syncDirectory(path.dirname(filename));
    await finishTransaction(filename);
    return 'incomplete_preserved';
  }
  await syncFile(file);
  if(file===partial) {await fs.rename(partial,output);await syncDirectory(path.dirname(filename));}
  archive.file=output;
  await commit(filename,ledger,tx.ids.map(id=>({id})),archive);
  await finishTransaction(filename);
  return true;
}
module.exports = { SCHEMA, sha256, indexLocation, readIndex, recordIdentity, plan, commit, withLock,
  syncDirectory,syncFile,atomicJson,readPrivateJson,readGap,verifyInterruptedArchive,
  beginTransaction,finishTransaction,recoverTransaction,coverageWarning };

return module.exports; })();
const RecoverySqlite = (() => { const module = { exports: {} };
'use strict';
// Scoped automatic Recovery metadata only. No note text, credentials, or
// outbound network access. Archive format and original Core IDB stay unchanged.
const fs=require('node:fs/promises');
const fsSync=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const Legacy=RecoveryIncremental;
const O=OperationalSqlite;
const SCHEMA=1, MARKER='learning-coach-recovery-sqlite-v1';
const MAX_TRACKED=2000000, MAX_BATCH=100000, SLICE=250;
const AUDIT_INTERVAL=24*60*60*1000;
const hash=Legacy.sha256, safeID=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const validName=n=>typeof n==='string'&&/^learning-coach-scoped-recovery-[A-Za-z0-9-]+\.jsonl\.gz$/.test(n);
const yieldUI=()=>new Promise(resolve=>setTimeout(resolve,0));
const dbName=index=>index+'.sqlite3';
const markerError=()=>new Error('recovery_sqlite_migration_marker_or_database_mismatch');
const runtime=O.runtime;
async function exists(file) {
  try {
    const st=await fs.lstat(file);
    if(!st.isFile()||st.isSymbolicLink())throw Error('recovery_sqlite_unsafe_metadata_path');
    return true;
  } catch(e){if(e.code==='ENOENT')return false;throw e;}
}
async function readMarker(index) {
  if(!await exists(index))return null;
  const st=await fs.stat(index);
  // Legacy v1 can be large; inspect its short canonical prefix instead of
  // loading the whole ledger each minute. Unrecognized JSON is checked by v1.
  if(st.size>4096)return null;
  let raw;
  try {raw=await Legacy.readPrivateJson(index,4096);}
  catch(error) {if(error instanceof SyntaxError)return null;throw error;}
  return raw?.schema===MARKER?raw:null;
}
async function hasSqliteState(index) {
  const present=await exists(dbName(index));
  // A missing main DB must not allow SQLite to create a new empty database.
  if(present)return true;
  if(await readMarker(index))return true;
  for(const suffix of ['-wal','-shm','-journal'])
    if(await exists(dbName(index)+suffix))return true;
  return false;
}
function init(db) {
  db.exec('PRAGMA foreign_keys=ON; PRAGMA trusted_schema=OFF; PRAGMA busy_timeout=50; PRAGMA synchronous=FULL;');
}
const DDL=`
CREATE TABLE metadata(key TEXT PRIMARY KEY, value TEXT NOT NULL) STRICT;
CREATE TABLE archives(
  name TEXT PRIMARY KEY, sha256 TEXT NOT NULL UNIQUE CHECK(length(sha256)=64),
  bytes INTEGER NOT NULL CHECK(bytes>0), added INTEGER NOT NULL CHECK(added>0),
  committed_at TEXT NOT NULL, mtime REAL NOT NULL, ctime REAL NOT NULL,
  verified_at INTEGER NOT NULL
) STRICT;
CREATE TABLE recovery_records(
  record_id TEXT PRIMARY KEY CHECK(length(record_id)=64),
  archive_name TEXT NOT NULL REFERENCES archives(name)
) STRICT, WITHOUT ROWID;
CREATE INDEX records_by_archive ON recovery_records(archive_name);
CREATE INDEX archives_by_verification ON archives(verified_at,name);
CREATE TABLE pending_batches(
  singleton INTEGER PRIMARY KEY CHECK(singleton=1), archive_name TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL
) STRICT;
CREATE TABLE pending_records(
  record_id TEXT PRIMARY KEY CHECK(length(record_id)=64),
  batch INTEGER NOT NULL DEFAULT 1 REFERENCES pending_batches(singleton) ON DELETE CASCADE
) STRICT, WITHOUT ROWID;
CREATE TABLE coverage_gaps(record_id TEXT PRIMARY KEY CHECK(length(record_id)=64)) STRICT, WITHOUT ROWID;
CREATE TABLE upload_receipts(
  client_id TEXT NOT NULL, endpoint TEXT NOT NULL, sha256 TEXT NOT NULL REFERENCES archives(sha256),
  bytes INTEGER NOT NULL CHECK(bytes>0), received_at TEXT NOT NULL, status TEXT NOT NULL,
  PRIMARY KEY(client_id,endpoint,sha256)
) STRICT, WITHOUT ROWID;
PRAGMA user_version=1;`;
function meta(db,key){return db.prepare('SELECT value FROM metadata WHERE key=?').get(key)?.value;}
async function transaction(db,work) {
  db.exec('BEGIN IMMEDIATE');
  try {const result=await work();db.exec('COMMIT');return result;}
  catch(e){try{db.exec('ROLLBACK');}catch(_){}throw e;}
}
async function insertIDs(stmt,ids,...args) {
  for(let i=0;i<ids.length;i++){
    if(!safeID(ids[i]))throw Error('recovery_sqlite_invalid_record_id');
    stmt.run(ids[i],...args);
    if((i+1)%SLICE===0)await yieldUI();
  }
}
async function statArchive(directory,name) {
  if(!validName(name))throw Error('recovery_sqlite_invalid_archive_name');
  let stat;
  try {stat=await fs.lstat(path.join(directory,name));}
  catch(e){if(e.code==='ENOENT')throw Error('previous_incremental_archive_missing_or_modified:'+name);throw e;}
  if(!stat.isFile()||stat.isSymbolicLink()||stat.size<=0)
    throw Error('previous_incremental_archive_missing_or_modified:'+name);
  return stat;
}
async function archiveDigest(file) {
  const h=crypto.createHash('sha256');
  for await(const chunk of fsSync.createReadStream(file))h.update(chunk);
  return h.digest('hex');
}
const putArchive=db=>db.prepare('INSERT INTO archives VALUES (?,?,?,?,?,?,?,?)');
function addArchive(db,archive,stat,added,committedAt) {
  if(!validName(path.basename(archive.file))||!safeID(archive.compressed_sha256)||
     !Number.isSafeInteger(archive.compressed_bytes)||archive.compressed_bytes!==stat.size)
    throw Error('recovery_sqlite_invalid_completed_archive');
  putArchive(db).run(path.basename(archive.file),archive.compressed_sha256,stat.size,added,
    committedAt||new Date().toISOString(),stat.mtimeMs,stat.ctimeMs,Date.now());
}
async function legacySource(index,appId) {
  const ledger=await Legacy.readIndex(index,appId,{scoped:true});
  const gap=await Legacy.readGap(index,appId,true);
  return {ledger,gap,digest:hash(JSON.stringify([ledger,gap]))};
}
async function legacyReceipts(index,appId) {
  const file=path.join(path.dirname(index),'.learning-coach-upload-receipts-'+hash(appId).slice(0,20)+'.json');
  if(!await exists(file))return [];
  const data=await Legacy.readPrivateJson(file,20*1024**2);
  if(data?.schema!=='learning-coach-snapshot-upload-receipts-v1'||data.vault_hash!==hash(appId)||
     !Array.isArray(data.receipts)||data.receipts.length>50000||
     !data.receipts.every(r=>safeID(r.sha256)&&typeof r.endpoint==='string'&&
       Number.isSafeInteger(r.bytes)&&r.bytes>0&&typeof r.received_at_utc==='string'))
    throw Error('recovery_sqlite_legacy_receipts_invalid');
  return data.receipts;
}
function validate(db,appId) {
  if(db.prepare('PRAGMA user_version').get().user_version!==SCHEMA||
     meta(db,'vault_hash')!==hash(appId)||meta(db,'scope')!=='current_vault_native_recovery'||
     meta(db,'migration_complete')!=='yes'||!safeID(meta(db,'legacy_digest'))||
     !safeID(meta(db,'migration_id')))throw markerError();
  // Prepare all tables now, not only when first used.
  for(const table of ['archives','recovery_records','pending_batches','pending_records','coverage_gaps','upload_receipts'])
    db.prepare('SELECT 1 FROM '+table+' LIMIT 1').get();
}
async function migrate(index,appId,DatabaseSync) {
  // Caller holds the same kernel mutex/legacy marker as beta.7.
  await Legacy.recoverTransaction(index,appId,{scoped:true});
  const source=await legacySource(index,appId), {ledger,gap}=source;
  const receipts=await legacyReceipts(index,appId);
  const backup=index+'.legacy-v1-'+source.digest+'.json';
  if(!await exists(backup))await Legacy.atomicJson(backup,{ledger,gap});
  else {
    const saved=await Legacy.readPrivateJson(backup,300*1024**2);
    if(hash(JSON.stringify([saved.ledger,saved.gap]))!==source.digest)
      throw Error('recovery_sqlite_legacy_backup_mismatch');
  }
  const dest=dbName(index), temp=dest+'.migration-'+crypto.randomBytes(12).toString('hex');
  const fh=await fs.open(temp,'wx',0o600);await fh.close();
  let db;
  try {
    db=new DatabaseSync(temp);
    init(db);
    db.exec('PRAGMA journal_mode=DELETE');
    await transaction(db,async()=>{
      db.exec(DDL);
      const put=db.prepare('INSERT INTO metadata VALUES (?,?)');
      for(const [k,v] of Object.entries({vault_hash:hash(appId),scope:'current_vault_native_recovery',
        legacy_digest:source.digest,migration_id:crypto.randomBytes(32).toString('hex')}))put.run(k,v);
      let offset=0;
      const directory=path.dirname(index);
      const insert=db.prepare('INSERT INTO recovery_records VALUES (?,?)');
      for(const a of ledger.archives) {
        const ids=ledger.ids.slice(offset,offset+a.added);
        const file=path.join(directory,a.file_name);
        const archive=await Legacy.verifyInterruptedArchive(file,{scoped:true,ids},appId);
        if(archive.compressed_sha256!==a.sha256||archive.compressed_bytes!==a.bytes)
          throw Error('recovery_sqlite_migration_archive_mismatch');
        const stat=await statArchive(directory,a.file_name);
        addArchive(db,archive,stat,ids.length,a.committed_at_utc);
        await insertIDs(insert,ids,a.file_name);
        offset+=ids.length;
      }
      if(offset!==ledger.ids.length||db.prepare('SELECT count(*) AS n FROM recovery_records').get().n!==ledger.ids.length)
        throw Error('recovery_sqlite_migration_count_mismatch');
      const receipt=db.prepare('INSERT OR REPLACE INTO upload_receipts VALUES (?,?,?,?,?,?)');
      const match=db.prepare('SELECT bytes FROM archives WHERE sha256=?');
      for(let i=0;i<receipts.length;i++){
        const r=receipts[i];
        if(match.get(r.sha256)?.bytes===r.bytes)
          // The old receipt format had no client ID. It is a historical hint
          // only; a GET authenticated as the current client must confirm it.
          receipt.run('',r.endpoint,r.sha256,r.bytes,r.received_at_utc,'legacy_unverified');
        if((i+1)%SLICE===0)await yieldUI();
      }
      await insertIDs(db.prepare('INSERT INTO coverage_gaps VALUES (?)'),gap?.ids||[]);
      db.exec('DELETE FROM coverage_gaps WHERE record_id IN (SELECT record_id FROM recovery_records)');
      put.run('migration_complete','yes');
    });
    if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||
       db.prepare('PRAGMA foreign_key_check').all().length)throw Error('recovery_sqlite_migration_integrity_failed');
    db.close();db=null;
    await Legacy.syncFile(temp);
    // Never replace a previously published database.
    await fs.link(temp,dest);await Legacy.syncDirectory(path.dirname(dest));
  } finally {
    if(db)db.close();
    await fs.unlink(temp).catch(()=>{});
    await fs.unlink(temp+'-journal').catch(()=>{});
  }
}
class RecoveryStore {
  constructor(db,index,appId){this.db=db;this.index=index;this.appId=appId;this.directory=path.dirname(index);}
  close(){this.db.close();}
  async auditArchives(now=Date.now()) {
    // Every run checks existence/size/metadata; only changed files and up to
    // four oldest overdue archives need content hashing. Never prune history.
    let cursor='', periodic=0;
    const get=this.db.prepare('SELECT * FROM archives WHERE name>? ORDER BY name LIMIT 250');
    const update=this.db.prepare('UPDATE archives SET mtime=?,ctime=?,verified_at=? WHERE name=?');
    for(;;){
      const rows=get.all(cursor);
      if(!rows.length)break;
      for(const a of rows){
        const st=await statArchive(this.directory,a.name);
        if(st.size!==a.bytes)throw Error('previous_incremental_archive_missing_or_modified:'+a.name);
        if(st.mtimeMs!==a.mtime||st.ctimeMs!==a.ctime){
          if(await archiveDigest(path.join(this.directory,a.name))!==a.sha256)
            throw Error('previous_incremental_archive_hash_mismatch:'+a.name);
          update.run(st.mtimeMs,st.ctimeMs,now,a.name);
        }
        cursor=a.name;
      }
      await yieldUI();
    }
    for(const a of this.db.prepare('SELECT * FROM archives WHERE verified_at<=? ORDER BY verified_at,name LIMIT 4').all(now-AUDIT_INTERVAL)){
      if(await archiveDigest(path.join(this.directory,a.name))!==a.sha256)
        throw Error('previous_incremental_archive_hash_mismatch:'+a.name);
      const st=await statArchive(this.directory,a.name);
      if(st.size!==a.bytes)throw Error('previous_incremental_archive_missing_or_modified:'+a.name);
      update.run(st.mtimeMs,st.ctimeMs,now,a.name);periodic++;
    }
    return periodic;
  }
  async plan(database){
    const rows=[...database.backupRows,...database.otherRows], seen=new Set(),pending=[];
    const lookup=this.db.prepare('SELECT 1 FROM recovery_records WHERE record_id=?');
    for(let i=0;i<rows.length;i++){
      const row=rows[i],id=await Legacy.recordIdentity(database.metadata.database_name,row);
      if(seen.has(id))throw Error('duplicate_recovery_record_identity_in_database');
      seen.add(id);
      if(!lookup.get(id))pending.push({row,id});
      if((i+1)%SLICE===0)await yieldUI();
    }
    if(pending.length>MAX_BATCH||this.db.prepare('SELECT count(*) AS n FROM recovery_records').get().n+pending.length>MAX_TRACKED)
      throw Error('incremental_index_record_limit_exceeded');
    return {pending,inspected:rows.length,alreadyArchived:rows.length-pending.length};
  }
  async begin(pending,output){
    const name=path.basename(output),ids=pending.map(x=>x.id);
    if(!validName(name)||path.dirname(output)!==this.directory||!ids.length||ids.length>MAX_BATCH||
       new Set(ids).size!==ids.length)throw Error('recovery_sqlite_invalid_pending_batch');
    await transaction(this.db,async()=>{
      this.db.prepare('INSERT INTO pending_batches VALUES (1,?,?)').run(name,new Date().toISOString());
      await insertIDs(this.db.prepare('INSERT INTO pending_records(record_id) VALUES (?)'),ids);
    });
  }
  pending(){
    const b=this.db.prepare('SELECT archive_name FROM pending_batches WHERE singleton=1').get();
    if(!b)return null;
    const ids=this.db.prepare('SELECT record_id FROM pending_records ORDER BY record_id').all().map(x=>x.record_id);
    if(!validName(b.archive_name)||!ids.length||ids.length>MAX_BATCH)throw Error('recovery_sqlite_invalid_pending_batch');
    return {scoped:true,archive_name:b.archive_name,ids};
  }
  async commit(archive){
    const tx=this.pending();
    if(!tx||path.basename(archive.file)!==tx.archive_name)throw Error('recovery_sqlite_pending_batch_mismatch');
    const verified=await Legacy.verifyInterruptedArchive(archive.file,tx,this.appId);
    if(verified.compressed_sha256!==archive.compressed_sha256||verified.compressed_bytes!==archive.compressed_bytes)
      throw Error('recovery_sqlite_completed_archive_mismatch');
    const st=await statArchive(this.directory,tx.archive_name);
    await transaction(this.db,async()=>{
      addArchive(this.db,verified,st,tx.ids.length);
      await insertIDs(this.db.prepare('INSERT INTO recovery_records VALUES (?,?)'),tx.ids,tx.archive_name);
      this.db.exec('DELETE FROM coverage_gaps WHERE record_id IN (SELECT record_id FROM pending_records); DELETE FROM pending_batches;');
    });
  }
  async rememberGap(){
    await transaction(this.db,async()=>{
      this.db.exec('INSERT OR IGNORE INTO coverage_gaps SELECT record_id FROM pending_records');
      if(this.db.prepare('SELECT count(*) AS n FROM coverage_gaps').get().n>MAX_TRACKED)
        throw Error('recovery_sqlite_coverage_gap_limit');
    });
  }
  async recover(){
    const tx=this.pending();
    if(!tx)return false;
    const output=path.join(this.directory,tx.archive_name),partial=output+'.partial';
    const file=await exists(output)?output:await exists(partial)?partial:null;
    if(!file){
      await this.rememberGap();
      this.db.exec('DELETE FROM pending_batches');return false;
    }
    let archive;
    try {archive=await Legacy.verifyInterruptedArchive(file,tx,this.appId);}
    catch(e){
      if(file!==partial||!(['Z_BUF_ERROR','Z_DATA_ERROR'].includes(e.code)||e.message==='incremental_interrupted_archive_invalid'))throw e;
      await this.rememberGap();
      await fs.rename(partial,partial+'.interrupted-'+crypto.randomBytes(8).toString('hex'));
      await Legacy.syncDirectory(this.directory);
      this.db.exec('DELETE FROM pending_batches');return 'incomplete_preserved';
    }
    await Legacy.syncFile(file);
    if(file===partial){await fs.rename(partial,output);await Legacy.syncDirectory(this.directory);}
    archive.file=output;
    await this.commit(archive);return true;
  }
  warning(){
    const n=this.db.prepare('SELECT count(*) AS n FROM coverage_gaps').get().n;
    return n?'interrupted_recovery_records_not_yet_preserved:'+n:null;
  }
  // Explicit offline export for controlled downgrade. Verify all archived
  // content, not only metadata; do not activate the exported ledger or delete DB.
  async exportLegacy(output){
    if(this.pending())throw Error('recovery_sqlite_rollback_pending_batch');
    const ids=[],archives=[];
    const lookup=this.db.prepare('SELECT record_id FROM recovery_records WHERE archive_name=? ORDER BY record_id');
    for(const a of this.db.prepare('SELECT * FROM archives ORDER BY committed_at,name').iterate()){
      const batchIds=lookup.all(a.name).map(x=>x.record_id);
      if(batchIds.length!==a.added||batchIds.length>MAX_BATCH)throw Error('recovery_sqlite_rollback_count_mismatch');
      const verified=await Legacy.verifyInterruptedArchive(path.join(this.directory,a.name),{scoped:true,ids:batchIds},this.appId);
      if(verified.compressed_sha256!==a.sha256||verified.compressed_bytes!==a.bytes)
        throw Error('recovery_sqlite_rollback_archive_mismatch');
      for(const id of batchIds)ids.push(id);
      archives.push({file_name:a.name,sha256:a.sha256,bytes:a.bytes,committed_at_utc:a.committed_at,added:a.added});
    }
    if(ids.length!==this.db.prepare('SELECT count(*) AS n FROM recovery_records').get().n)
      throw Error('recovery_sqlite_rollback_count_mismatch');
    const ledger={schema:Legacy.SCHEMA,app_id_hash:hash(this.appId),scope:'current_vault_native_recovery',ids,archives};
    const gaps=this.db.prepare('SELECT record_id FROM coverage_gaps ORDER BY record_id').all().map(x=>x.record_id);
    const originalReceipts=await legacyReceipts(this.index,this.appId);
    const byKey=new Map(originalReceipts.map(r=>[JSON.stringify([r.endpoint,r.sha256]),r]));
    for(const r of this.db.prepare("SELECT endpoint,sha256,bytes,received_at,status FROM upload_receipts WHERE client_id<>'' ORDER BY received_at").iterate())
      byKey.set(JSON.stringify([r.endpoint,r.sha256]),{endpoint:r.endpoint,sha256:r.sha256,bytes:r.bytes,
        received_at_utc:r.received_at,receipt_status:r.status});
    const receipts=[...byKey.values()];
    if(receipts.length>50000)throw Error('recovery_sqlite_rollback_receipt_limit');
    // Old readers cap the JSON index at 150 MiB; never export a file they
    // cannot read. Export in a newly created directory to avoid overwrites.
    if(Buffer.byteLength(JSON.stringify(ledger))>150*1024**2)
      throw Error('recovery_sqlite_rollback_index_too_large');
    await fs.mkdir(output,{mode:0o700});
    await Legacy.atomicJson(path.join(output,path.basename(this.index)),ledger);
    if(gaps.length)await Legacy.atomicJson(path.join(output,path.basename(this.index)+'.coverage-gap.json'),
      {schema:'learning-coach-recovery-coverage-gap-v1',app_id_hash:hash(this.appId),scoped:true,ids:gaps});
    await Legacy.atomicJson(path.join(output,'.learning-coach-upload-receipts-'+hash(this.appId).slice(0,20)+'.json'),
      {schema:'learning-coach-snapshot-upload-receipts-v1',vault_hash:hash(this.appId),receipts});
    const result={record_count:ids.length,archive_count:archives.length,unresolved_gaps:gaps.length,receipt_count:receipts.length};
    await Legacy.atomicJson(path.join(output,'EXPORT-COMPLETE.json'),result);
    return result;
  }
  receiptAdapter(filename,clientId){
    if(typeof clientId!=='string'||!clientId||clientId.length>512)throw Error('recovery_sqlite_receipt_client_identity_required');
    const a=this.db.prepare('SELECT sha256,bytes FROM archives WHERE name=?').get(path.basename(filename));
    if(!a)throw Error('recovery_sqlite_archive_not_committed');
    return {expected:a,
      find:(endpoint,sha,bytes)=>!!this.db.prepare('SELECT 1 FROM upload_receipts WHERE client_id IN (?,?) AND endpoint=? AND sha256=? AND bytes=?').get(clientId,'',endpoint,sha,bytes),
      save:r=>{
        if(r.sha256!==a.sha256||r.bytes!==a.bytes)throw Error('recovery_sqlite_receipt_archive_mismatch');
        this.db.prepare('INSERT OR REPLACE INTO upload_receipts VALUES (?,?,?,?,?,?)').run(clientId,r.endpoint,r.sha256,r.bytes,r.received_at_utc,r.receipt_status);
      }};
  }
}
// Must be called under Legacy.withLock(index,...). No fallback after any
// database/marker exists. If publication was interrupted, compare the source
// exactly before finishing the marker, never overwrite an advanced v1 index.
async function open(index,appId,{enable=true}={}){
  const existing=await hasSqliteState(index), DatabaseSync=runtime();
  if(!existing&&!enable)return null;
  if(!DatabaseSync){
    if(existing)throw Error('recovery_sqlite_runtime_required_after_migration');
    return null;
  }
  const dest=dbName(index);
  let marker=await readMarker(index);
  if(!await exists(dest)){
    if(existing||marker)throw markerError();
    await migrate(index,appId,DatabaseSync);
  }
  for(const suffix of ['-wal','-shm','-journal'])await exists(dest+suffix);
  // A disappeared main file is never intentionally recreated.
  if(!await exists(dest))throw markerError();
  const db=new DatabaseSync(dest);
  try {
    init(db);validate(db,appId);
    if(marker){
      if(marker.vault_hash!==hash(appId)||marker.database!==path.basename(dest)||
         marker.migration_id!==meta(db,'migration_id'))throw markerError();
    }else{
      const source=await legacySource(index,appId);
      if(source.digest!==meta(db,'legacy_digest')||await exists(index+'.transaction.json'))throw markerError();
      await Legacy.atomicJson(index,{schema:MARKER,vault_hash:hash(appId),
        database:path.basename(dest),migration_id:meta(db,'migration_id')});
    }
    if(db.prepare('PRAGMA journal_mode=WAL').get().journal_mode!=='wal')
      throw Error('recovery_sqlite_wal_unavailable');
    return new RecoveryStore(db,index,appId);
  }catch(e){db.close();throw e;}
}
async function withReceiptStore(index,appId,filename,clientId,work){
  if(!await hasSqliteState(index))return work(null);
  return Legacy.withLock(index,async()=>{
    const store=await open(index,appId,{enable:false});
    if(!store)throw markerError();
    try {return await work(store.receiptAdapter(filename,clientId));}
    finally {store.close();}
  });
}
module.exports={open,hasSqliteState,withReceiptStore,dbName,runtime,SCHEMA,MARKER};

return module.exports; })();
const RecoverySettings = (() => { const module = { exports: {} };
'use strict';
// Unofficial File Recovery internals. Never guess units or write unknown fields.
// A persisted opt-in in Learning Coach is required before calling tryApply.
const TARGET = Object.freeze({ snapshot_interval_minutes: 1, history_length_days: 30 });
const CANDIDATE_FIELDS = Object.freeze([
  ['snapshotInterval', 'historyLength'],
  ['snapshotIntervalMinutes', 'historyLengthDays'],
]);
function discover(app) {
  const plugin = app?.internalPlugins?.plugins?.['file-recovery'];
  const instance = plugin?.instance;
  if (!instance) return { supported: false, reason: 'core_file_recovery_not_enabled' };
  for (const [label, object] of [['instance.settings', instance.settings], ['instance.options', instance.options], ['core.settings', plugin.settings]]) {
    if (!object || typeof object !== 'object' || Array.isArray(object)) continue;
    for (const [interval, history] of CANDIDATE_FIELDS) {
      if (!Object.prototype.hasOwnProperty.call(object, interval) || !Object.prototype.hasOwnProperty.call(object, history)) continue;
      const minutes = object[interval], days = object[history];
      if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440 || !Number.isInteger(days) || days < 1 || days > 3650)
        continue;
      // Persistence must be provided by the object owner. An in-memory mutation is NOT success.
      const owner = label === 'core.settings' ? plugin : instance;
      const method = typeof owner.saveSettings === 'function' ? 'saveSettings' :
        typeof owner.saveOptions === 'function' ? 'saveOptions' : null;
      if (!method) return { supported: false, reason: 'safe_persistence_method_not_exposed', detected: {label, interval, history, minutes, days} };
      return { supported: true, label, object, owner, method, interval, history, current: {minutes, days} };
    }
  }
  return { supported: false, reason: 'known_minute_day_setting_fields_not_exposed' };
}
async function tryApply(app) {
  const source = discover(app);
  if (!source.supported) return { status: 'unsupported', reason: source.reason, detected: source.detected || null };
  const { object, owner, method, interval, history, current } = source;
  if (current.minutes === 1 && current.days === 30) return { status: 'already_configured', observed: TARGET };
  try {
    object[interval] = 1;
    object[history] = 30;
    await owner[method]();
    if (object[interval] !== 1 || object[history] !== 30)
      throw new Error('recovery_settings_readback_mismatch');
    // The private API does not prove persistence across restart. Do not report verified success.
    return { status: 'applied_runtime_unverified_restart', previous: current, observed: TARGET,
      method, fields: [interval, history] };
  } catch (error) {
    object[interval] = current.minutes;
    object[history] = current.days;
    throw new Error('recovery_settings_apply_failed:' + String(error?.message || error));
  }
}
module.exports = { TARGET, discover, tryApply };

return module.exports; })();
const SnapshotUploader = (() => { const module = { exports: {} };
'use strict';
// Explicit, manual, user-authenticated transfer of local snapshot archives.
// No token persistence or automatic sending.
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const http = require('node:http');
const https = require('node:https');
const zlib = require('node:zlib');

const RECEIPT_SCHEMA = 'learning-coach-snapshot-upload-receipts-v1';
const ARCHIVE_RE = /^learning-coach-(vault|both|recovery|recovery-all|recovery-incremental|scoped-recovery)-[A-Za-z0-9-]+\.jsonl\.gz$/;
const MAX_UPLOAD_BYTES = 256 * 1024 * 1024;
const MAX_RESPONSE_BYTES = 16 * 1024;
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const validHash = h => typeof h === 'string' && /^[a-f0-9]{64}$/.test(h);
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function validateEndpoint(raw) {
  const url = new URL(raw);
  const local = ['localhost','127.0.0.1','[::1]'].includes(url.hostname);
  if (!((url.protocol === 'https:') || (url.protocol === 'http:' && local)) ||
      url.username || url.password || url.search || url.hash ||
      url.pathname !== '/v1/snapshots') throw new Error('snapshot_endpoint_must_be_https_v1_snapshots_or_localhost_http');
  return url;
}
function requireToken(token) {
  if (typeof token !== 'string' || token.length < 32 || token.length > 4096 || /[\r\n]/.test(token))
    throw new Error('snapshot_upload_token_required');
  return token;
}
function receiptFile(directory, appId) {
  if (typeof appId !== 'string' || !appId || appId.length > 512) throw new Error('missing_vault_identity');
  return path.join(directory, '.learning-coach-upload-receipts-' + sha256(appId).slice(0, 20) + '.json');
}
async function listArchives(directory = path.join(os.homedir(),'Downloads')) {
  const items=[];
  for (const name of await fsp.readdir(directory)) {
    if (!ARCHIVE_RE.test(name)) continue;
    const filename=path.join(directory,name);
    const stat=await fsp.lstat(filename);
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size<=0 || stat.size>MAX_UPLOAD_BYTES) continue;
    items.push({name,filename,size:stat.size,modified:stat.mtimeMs});
  }
  return items.sort((a,b)=>b.modified-a.modified);
}
async function fileDigest(filename) {
  const h=crypto.createHash('sha256');
  for await (const chunk of fs.createReadStream(filename)) h.update(chunk);
  return h.digest('hex');
}
async function readReceipts(filename, appId) {
  let raw;
  try { raw=await fsp.readFile(filename,'utf8'); }
  catch(e) { if(e.code==='ENOENT') return {schema:RECEIPT_SCHEMA, vault_hash:sha256(appId), receipts:[]}; throw e; }
  if (raw.length>20*1024*1024) throw new Error('upload_receipts_too_large');
  let data;
  try{data=JSON.parse(raw);}catch{throw new Error('upload_receipts_corrupt_fail_closed');}
  if(!data || data.schema!==RECEIPT_SCHEMA || data.vault_hash!==sha256(appId) ||
    !Array.isArray(data.receipts) || data.receipts.length>50000 ||
    !data.receipts.every(r => validHash(r.sha256) && typeof r.endpoint==='string' &&
      Number.isSafeInteger(r.bytes) && r.bytes>0 && typeof r.received_at_utc==='string'))
    throw new Error('upload_receipts_invalid_fail_closed');
  return data;
}
async function writeReceipts(filename, value) {
  const temp=filename+'.'+crypto.randomBytes(6).toString('hex')+'.partial';
  try {
    await fsp.writeFile(temp,JSON.stringify(value)+'\n',{encoding:'utf8',mode:0o600,flag:'wx'});
    await fsp.rename(temp,filename);
  } catch(e) { await fsp.unlink(temp).catch(()=>{}); throw e; }
}
function requestJson(url, method, token, headers={}, bodyStream=null, timeout=60000) {
  return new Promise((resolve,reject)=>{
    const transport=url.protocol==='https:'?https:http;
    const req=transport.request(url,{method,headers:{Authorization:'Bearer '+token,...headers},timeout},res=>{
      let bufs=[],total=0;
      res.on('data',b=>{total+=b.length;if(total>MAX_RESPONSE_BYTES){req.destroy(new Error('snapshot_server_response_too_large'));return;}bufs.push(b);});
      res.on('end',()=>{
        let data;
        try{data=JSON.parse(Buffer.concat(bufs).toString('utf8'));}catch{reject(new Error('snapshot_server_invalid_json'));return;}
        resolve({status:res.statusCode,data});
      });
      res.on('error',reject);
    });
    req.on('timeout',()=>req.destroy(new Error('snapshot_upload_timeout')));
    req.on('error',reject);
    if (bodyStream) {
      bodyStream.on('error',e=>req.destroy(e));
      bodyStream.pipe(req);
    } else req.end();
  });
}
function retryable(error) { return !(error && error.permanent); }
function permanent(message) {const e=new Error(message); e.permanent=true;return e;}
async function uploadArchive({endpoint, token, filename, appId, directory, timeout=120000, attempts=3, latestVault=false, receiptStore=null}) {
  const url=validateEndpoint(endpoint);
  requireToken(token);
  if (!Number.isInteger(attempts) || attempts<1 || attempts>5) throw new Error('invalid_attempts');
  const folder=directory || path.join(os.homedir(),'Downloads');
  if (path.resolve(filename)!==path.join(path.resolve(folder),path.basename(filename)) || !ARCHIVE_RE.test(path.basename(filename)))
    throw new Error('archive_must_be_in_downloads');
  if (latestVault && !path.basename(filename).startsWith('learning-coach-vault-'))
    throw new Error('latest_policy_requires_vault_archive');
  const stat=await fsp.lstat(filename);
  if (!stat.isFile() || stat.isSymbolicLink() || stat.size<=0 || stat.size>MAX_UPLOAD_BYTES) throw new Error('invalid_archive_file');
  const h=await fileDigest(filename);
  if(receiptStore && (latestVault || receiptStore.expected?.sha256!==h || receiptStore.expected?.bytes!==stat.size))
    throw permanent('snapshot_sqlite_archive_hash_or_size_mismatch');
  const ledgerName=receiptFile(folder,appId);
  const ledger=receiptStore?null:await readReceipts(ledgerName,appId);
  const endpointKey=url.origin+url.pathname;
  const hasReceipt=receiptStore?receiptStore.find(endpointKey,h,stat.size):ledger.receipts.some(r=>r.sha256===h && r.endpoint===endpointKey && r.bytes===stat.size);
  if (!latestVault && hasReceipt) {
    // A local receipt is not authoritative forever: confirm the remote archive still exists.
    const check=new URL('/v1/snapshots/'+h,url.origin);
    const remote=await requestJson(check,'GET',token,{},null,timeout);
    if(remote.status===200 && remote.data?.stored===true && remote.data?.sha256===h && remote.data?.bytes===stat.size) {
      if(receiptStore) receiptStore.save({endpoint:endpointKey,sha256:h,bytes:stat.size,received_at_utc:new Date().toISOString(),receipt_status:'confirmed'});
      return {status:'already_acknowledged_and_confirmed',sha256:h,bytes:stat.size};
    }
    if(remote.status!==404) throw new Error('remote_receipt_status_unexpected_http_'+remote.status);
    // Remote copy was deleted: re-send and repair remote storage idempotently.
  }
  let result;
  for(let n=0;n<attempts;n++) {
    try {
      result=await requestJson(url,'POST',token,{ 'Content-Type':'application/gzip',
        'Content-Length':String(stat.size), 'X-Archive-SHA256':h,
        'Idempotency-Key':h,
        ...(latestVault ? {'X-Archive-Policy':'vault-latest-v1'} : {})
      },fs.createReadStream(filename),timeout);
      if (result.status===401 || result.status===403 || result.status===404 || result.status===413 || result.status===422)
        throw permanent('snapshot_upload_rejected_http_'+result.status);
      if (result.status===409) throw permanent('snapshot_hash_conflict');
      if (![200,201].includes(result.status)) throw new Error('snapshot_server_http_'+result.status);
      if (latestVault && result.data?.latest_vault !== true)
        throw permanent('snapshot_server_latest_policy_not_supported');
      if (result.data?.stored!==true || result.data?.sha256!==h || result.data?.bytes!==stat.size)
        throw new Error('snapshot_ack_mismatch');
      // Verify local file did not change while being streamed.
      const final=await fsp.stat(filename);
      if(final.size!==stat.size || final.mtimeMs!==stat.mtimeMs || (await fileDigest(filename))!==h)
        throw permanent('snapshot_changed_during_transfer');
      const receipt={endpoint:endpointKey,sha256:h,bytes:stat.size,
        received_at_utc:new Date().toISOString(),archive_name:path.basename(filename),
        receipt_status:result.data.duplicate?'duplicate':'stored'};
      if(receiptStore) receiptStore.save(receipt);
      else {
        ledger.receipts=ledger.receipts.filter(r=>!(r.sha256===h && r.endpoint===endpointKey));
        ledger.receipts.push(receipt);
        await writeReceipts(ledgerName,ledger);
      }
      return {status:result.data.duplicate?'duplicate_on_server':'uploaded',sha256:h,bytes:stat.size};
    } catch(e) {if(!retryable(e) || n===attempts-1) throw e;await wait(400*2**n);}
  }
  throw new Error('snapshot_upload_unreachable');
}
async function testUpload({endpoint,token,timeout=30000}) {
  const url=validateEndpoint(endpoint);requireToken(token);
  const tmp=await fsp.mkdtemp(path.join(os.tmpdir(),'lc-upload-test-'));
  const name='learning-coach-vault-1970-01-01T00-00-00-'+crypto.randomBytes(6).toString('hex')+'.jsonl.gz';
  const filename=path.join(tmp,name);
  const header={type:'header',schema:'learning-coach-local-snapshot-v1',mode:'vault'};
  const raw=JSON.stringify(header)+'\n';
  const counts={files:0,folders:0,recovery_snapshots:0,graph_edges:0,vault_bytes:0,recovery_bytes:0};
  const footer={type:'footer',schema:header.schema,counts,stream_sha256:sha256(raw)};
  await fsp.writeFile(filename,zlib.gzipSync(Buffer.from(raw+JSON.stringify(footer)+'\n')),{flag:'wx',mode:0o600});
  try { return await uploadArchive({endpoint:url.href,token,filename,appId:'__synthetic_test__',directory:tmp,timeout}); }
  finally {await fsp.rm(tmp,{recursive:true,force:true});}
}
module.exports={RECEIPT_SCHEMA,validateEndpoint,listArchives,readReceipts,receiptFile,fileDigest,
  uploadArchive,testUpload};

return module.exports; })();
const SnapshotEnrollment = (() => { const module = { exports: {} };
'use strict';
// Unified install identity: Telemetry supplies the canonical deviceId and
// clientId. Snapshot has its own narrow-scoped bearer/proof and private queue.
// No shared bearer embedded in source/ZIP; Telemetry DB remains untouched.
const fs = require('node:fs/promises');
const crypto = require('node:crypto');
const path = require('node:path');
const https = require('node:https');

const ENDPOINT = 'https://telemetry.biotron.ir/v1/snapshots';
const REGISTER = ENDPOINT + '/register';
const SCHEMA = 'learning-coach-snapshot-linked-auth-v2';
// Keep the old v1 credentials file intact for a safe/manual migration.
const FILE = '.snapshot-linked-auth.json';
const REFRESH_BEFORE_MS = 7 * 24 * 60 * 60 * 1000;

const hash = x => crypto.createHash('sha256').update(x).digest('hex');
const canonicalClient = x => typeof x === 'string' && /^client-[a-f0-9]{32}$/.test(x);
const stableId = x => typeof x === 'string' && /^[A-Za-z0-9._-]{1,128}$/.test(x);
const hex64 = x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
const goodToken = x => typeof x === 'string' && x.length >= 32 && x.length <= 256 && !/[\r\n]/.test(x);

function createIdentity(appId, telemetryInstallId) {
  if (typeof appId !== 'string' || !appId || appId.length > 512)
    throw new Error('snapshot_client_vault_id_invalid');
  if (!stableId(telemetryInstallId)) throw new Error('telemetry_install_identity_unavailable');
  return {
    schema:SCHEMA,
    install_id:telemetryInstallId,
    recovery_proof:crypto.randomBytes(32).toString('hex'),
    vault_id:hash(appId),
    client_id:null,
    participant_id:null,
    token:null,
    expires_at_unix:0,
  };
}
function validateState(s, appId, telemetryInstallId) {
  if (!s || s.schema !== SCHEMA || !stableId(s.install_id) ||
      s.install_id !== telemetryInstallId || !hex64(s.recovery_proof) ||
      !hex64(s.vault_id) || s.vault_id !== hash(appId) ||
      !(s.client_id === null || canonicalClient(s.client_id)) ||
      !(s.participant_id === null || stableId(s.participant_id)) ||
      !(s.token === null || goodToken(s.token)) ||
      !Number.isSafeInteger(s.expires_at_unix) || s.expires_at_unix < 0)
    throw new Error('snapshot_linked_identity_mismatch_fail_closed');
  return s;
}
async function writeState(file, state) {
  const tmp = file + '.' + crypto.randomBytes(8).toString('hex') + '.partial';
  try {
    const data = JSON.stringify(state) + '\n';
    await fs.writeFile(tmp,data,{flag:'wx',mode:0o600});
    await fs.rename(tmp,file);
    if (process.platform !== 'win32') await fs.chmod(file,0o600);
  } catch (error) {
    await fs.unlink(tmp).catch(()=>{});
    throw error;
  }
}
async function loadOrCreate(directory, appId, telemetryInstallId) {
  const file=path.join(directory,FILE);
  let stat;
  try {stat=await fs.lstat(file);}
  catch(error) {if(error.code!=='ENOENT') throw error;}
  if (stat) {
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 8192 ||
        (process.platform !== 'win32' && (stat.mode & 0o077)))
      throw new Error('snapshot_client_auth_not_private');
    return {file,state:validateState(JSON.parse(await fs.readFile(file,'utf8')),appId,telemetryInstallId)};
  }
  const state=createIdentity(appId,telemetryInstallId);
  // A crash before enrollment still leaves the stable proof on disk.
  try {
    await fs.writeFile(file,JSON.stringify(state)+'\n',{mode:0o600,flag:'wx'});
  } catch(error) {
    if(error.code==='EEXIST') return loadOrCreate(directory,appId,telemetryInstallId);
    throw error;
  }
  return {file,state};
}
function postEnrollment(payload, timeout=15000) {
  const url=new URL(REGISTER);
  if(url.protocol!=='https:'||url.hostname!=='telemetry.biotron.ir'||
      url.pathname!=='/v1/snapshots/register'||url.search)
    throw new Error('snapshot_registration_endpoint_invalid');
  const body=Buffer.from(JSON.stringify(payload));
  if(body.length>4096) throw new Error('snapshot_registration_payload_too_large');
  return new Promise((resolve,reject)=>{
    const req=https.request(url,{
      method:'POST',
      timeout,
      headers:{
        'Content-Type':'application/json',
        'Content-Length':String(body.length),
        'User-Agent':'LearningCoach-Snapshot/1',
      },
    },res=>{
      const bufs=[];
      let length=0;
      res.on('data',chunk=>{
        length+=chunk.length;
        if(length>8192){req.destroy(new Error('snapshot_registration_response_too_large'));return;}
        bufs.push(chunk);
      });
      res.on('error',reject);
      res.on('end',()=>{
        let value;
        try {value=JSON.parse(Buffer.concat(bufs).toString('utf8'));}
        catch {reject(new Error('snapshot_registration_invalid_response'));return;}
        resolve({status:res.statusCode||0,data:value});
      });
    });
    req.on('timeout',()=>req.destroy(new Error('snapshot_registration_timeout')));
    req.on('error',reject);
    req.end(body);
  });
}
class SnapshotEnrollment {
  constructor({appId, directory, pluginVersion, telemetryProvider, request=postEnrollment}={}) {
    if(typeof pluginVersion!=='string'||!pluginVersion||
       !/^[A-Za-z0-9.-]{1,48}$/.test(pluginVersion))
      throw new Error('snapshot_client_plugin_version_invalid');
    if(typeof telemetryProvider!=='function')
      throw new Error('telemetry_identity_provider_required');
    this.appId=appId;
    this.directory=directory;
    this.pluginVersion=pluginVersion;
    this.telemetryProvider=telemetryProvider;
    this.request=request;
    this.loaded=null;
    this.inFlight=null;
  }
  async load(telemetryInstallId) {
    if(!this.loaded)
      this.loaded=await loadOrCreate(this.directory,this.appId,telemetryInstallId);
    else validateState(this.loaded.state,this.appId,telemetryInstallId);
    return this.loaded.state;
  }
  async credential({force=false}={}) {
    if(this.inFlight) return this.inFlight;
    this.inFlight=this._credential(force);
    try {return await this.inFlight;}
    finally {this.inFlight=null;}
  }
  async _credential(force) {
    const local=await this.telemetryProvider({withToken:false});
    if(!local || !stableId(local.install_id))
      throw new Error('telemetry_install_identity_unavailable');
    const state=await this.load(local.install_id);
    const now=Date.now();
    if(state.client_id && local.client_id &&
       state.client_id!==local.client_id)
      throw new Error('telemetry_client_identity_changed_fail_closed');
    if(state.participant_id && local.participant_id &&
       state.participant_id!==local.participant_id)
      throw new Error('telemetry_participant_identity_changed_fail_closed');
    if(!force && goodToken(state.token) && canonicalClient(state.client_id) &&
       state.expires_at_unix*1000 > now + REFRESH_BEFORE_MS)
      return {token:state.token,client_id:state.client_id};

    // Telemetry enrolls with its existing flow. The Telemetry bearer is sent
    // only to the Snapshot receiver for read-only introspection over loopback;
    // it is never saved inside the Snapshot auth file.
    const source=await this.telemetryProvider({withToken:true});
    if(!source || source.install_id!==state.install_id ||
       !canonicalClient(source.client_id) ||
       !stableId(source.participant_id) ||
       !goodToken(source.token))
      throw new Error('telemetry_authenticated_identity_unavailable');
    if(state.client_id && state.client_id!==source.client_id)
      throw new Error('telemetry_client_identity_changed_fail_closed');
    const response=await this.request({
      install_id:state.install_id,
      recovery_proof:state.recovery_proof,
      vault_id:state.vault_id,
      plugin_id:'markdown-learning-coach-v5',
      plugin_version:this.pluginVersion,
      telemetry_token:source.token,
    });
    if(![200,201].includes(response.status)) {
      const reason=typeof response.data?.error==='string'
        ?response.data.error.replace(/[^a-z0-9_]/g,'').slice(0,72)
        :'server_error';
      throw new Error('snapshot_registration_http_'+response.status+'_'+reason);
    }
    const {token,client_id,expires_at_unix}=response.data||{};
    if(!goodToken(token)||!canonicalClient(client_id)||
      client_id!==source.client_id ||
      !Number.isSafeInteger(expires_at_unix)||
      expires_at_unix*1000 < now+60_000)
      throw new Error('snapshot_registration_invalid_credential');
    state.token=token;
    state.client_id=client_id;
    state.participant_id=source.participant_id;
    state.expires_at_unix=expires_at_unix;
    await writeState(this.loaded.file,state);
    return {token,client_id};
  }
}
function postOperationalStatus(payload, token, timeout=12000) {
  if(!goodToken(token)) throw new Error('snapshot_status_auth_required');
  const url=new URL(ENDPOINT+'/status');
  if(url.protocol!=='https:' || url.hostname!=='telemetry.biotron.ir' ||
     url.pathname!=='/v1/snapshots/status' || url.search)
    throw new Error('snapshot_status_destination_invalid');
  const body=Buffer.from(JSON.stringify(payload));
  if(body.length>1024) throw new Error('snapshot_status_size_limit');
  return new Promise((resolve,reject)=>{
    const request=https.request(url,{
      method:'POST',timeout,
      headers:{
        Authorization:'Bearer '+token,
        'Content-Type':'application/json',
        'Content-Length':String(body.length),
        'User-Agent':'LearningCoach-Snapshot-Status/1',
      },
    },response=>{
      let chunks=[],size=0;
      response.on('data',chunk=>{
        size+=chunk.length;
        if(size>2048){request.destroy(new Error('snapshot_status_response_too_large'));return;}
        chunks.push(chunk);
      });
      response.on('error',reject);
      response.on('end',()=>{
        let parsed;
        try {parsed=JSON.parse(Buffer.concat(chunks).toString('utf8'));}
        catch {reject(new Error('snapshot_status_invalid_json'));return;}
        if(response.statusCode!==200 || parsed?.ok!==true){
          reject(new Error('snapshot_status_http_'+(response.statusCode||0)));
          return;
        }
        resolve(true);
      });
    });
    request.on('timeout',()=>request.destroy(new Error('snapshot_status_timeout')));
    request.on('error',reject);
    request.end(body);
  });
}

module.exports={ENDPOINT,REGISTER,FILE,SCHEMA,REFRESH_BEFORE_MS,
  createIdentity,validateState,loadOrCreate,postEnrollment,postOperationalStatus,SnapshotEnrollment};

return module.exports; })();
const TeamSnapshotAuto = (() => { const module = { exports: {} };
'use strict';
// Automatic per-install enrollment, like Telemetry. No shared bearer in ZIP.
const fsp=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const crypto=require('node:crypto');


const ENDPOINT=SnapshotEnrollment.ENDPOINT;
const MIN_INTERVAL_MS=60*1000;
const MAX_LOCAL_BYTES=2*1024*1024*1024;
const MAX_UPLOADS_PER_TICK=6;
const LOCAL_RETENTION_MS=30*24*60*60*1000;
const ARCHIVE_EXT='.jsonl.gz';
const digest=value=>crypto.createHash('sha256').update(value).digest('hex');
function vaultRoot(app) {
  const adapter=app?.vault?.adapter;
  const base=typeof adapter?.getBasePath==='function' ?adapter.getBasePath():adapter?.basePath;
  if(typeof base!=='string'||!path.isAbsolute(base))
    throw new Error('team_backup_desktop_vault_path_required');
  return base;
}
function privateDirectory(appId, home=os.homedir()) {
  if(typeof appId!=='string'||!appId||appId.length>512)
    throw new Error('team_backup_stable_vault_identity_required');
  return path.join(home,'.learning-coach-team-snapshots',digest(appId).slice(0,24));
}
function vaultFingerprint(core, app) {
  const { files } = core.stableFileList(app.vault);
  const sha = crypto.createHash('sha256');
  // Empty-folder creation, deletion and rename must also create a new snapshot.
  // The native file list already excludes PDFs, images and other attachments.
  const folders = typeof core.stableFolders === 'function' ? core.stableFolders(app.vault) : [];
  for (const folder of folders) sha.update(JSON.stringify(['folder', folder]) + '\n');
  for (const file of files) {
    const stat = file.stat || {};
    if (!Number.isFinite(stat.mtime) || !Number.isFinite(stat.size))
      throw new Error('team_backup_missing_vault_file_timestamp');
    sha.update(JSON.stringify([file.path, stat.size, stat.mtime, stat.ctime ?? null]) + '\n');
  }
  return sha.digest('hex');
}
async function recoveryFingerprint(core, app) {
  const rows = await core.readCoreRecovery(app);
  const source = vaultRoot(app);
  const scoped = core.inspectRecoveryRows(rows, source, {
    allowRelative: await core.perVaultRecoveryDatabaseConfirmed(app),
  });
  // Do not silently omit malformed records from what claims to be a complete backup.
  if (scoped.stats.unsupported) throw new Error('team_backup_unsupported_recovery_records');
  if (scoped.stats.ambiguous_unscoped_relative_paths)
    throw new Error('team_backup_unscoped_relative_recovery_paths');
  const sha = crypto.createHash('sha256');
  for (const {row} of scoped.selected) {
    sha.update(JSON.stringify(row) + '\n');
  }
  return { fingerprint: sha.digest('hex'), count: scoped.selected.length };
}
async function directoryUsed(folder) {
  let total = 0;
  for (const entry of await fsp.readdir(folder, { withFileTypes: true })) {
    // Include incomplete/interrupted archives and private metadata in the cap.
    if (!entry.isFile()) continue;
    const stat = await fsp.lstat(path.join(folder, entry.name));
    if (!stat.isSymbolicLink()) total += stat.size;
  }
  return total;
}
async function safePrivateDir(directory) {
  await fsp.mkdir(directory, { recursive: true, mode: 0o700 });
  const stat = await fsp.lstat(directory);
  if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error('team_backup_directory_is_not_private');
  if (process.platform !== 'win32') {
    await fsp.chmod(directory, 0o700);
  }
}
class TeamSnapshotAutoSync {
  constructor({ app, pluginId, pluginVersion = '6.4.2-beta.5', core, uploader,
                enrollment=null, telemetryProvider=null,
                statusReporter=SnapshotEnrollment.postOperationalStatus,
                onStatus = () => {}, home = os.homedir(),
                intervalMs = MIN_INTERVAL_MS, queueFactory=SnapshotQueue.open, performanceManager=null } = {}) {
    if (!core || !uploader) throw new Error('team_backup_core_and_uploader_required');
    if (!Number.isInteger(intervalMs) || intervalMs < MIN_INTERVAL_MS)
      throw new Error('team_backup_interval_too_short');
    this.app=app;
    this.pluginId=pluginId;
    this.core=core;
    this.uploader=uploader;
    this.onStatus=onStatus;
    this.intervalMs=intervalMs;
    this.home=home;
    this.enrollment=enrollment;
    this.telemetryProvider=telemetryProvider;
    this.statusReporter=statusReporter;
    this.lastStatusReportAt=0;
    this.pluginVersion=pluginVersion;
    this.directory=null;
    this.timer=null;
    this.onlineHandler=null;
    this.running=false;
    this.busy=false;
    this.vaultLast=null;
    this.vaultInitialCapturePending=true;
    this.ackedNames=new Set();
    this.retryAfter=new Map();
    this.localQuotaPaused=false;
    this.lastVaultError=null;
    this.lastError=null;
    this.lastUploadedAt=null;
    this.state='inactive';
    this.queueFactory=queueFactory;
    this.performanceManager=performanceManager;
    this.queueStore=null;
    this.queueClient=null;
  }
  status(state, error = null) {
    this.state=state;
    this.lastError=error ? String(error?.message || error).slice(0,240) : null;
    this.onStatus({state, lastError:this.lastError, lastUploadedAt:this.lastUploadedAt,recoveryStorage:this.recoveryStorage||null});
  }
  async start() {
    if (this.running) return;
    const directory = privateDirectory(this.app?.appId,this.home);
    try { await safePrivateDir(directory); }
    catch (error) { this.status('local_storage_error',error); return; }
    this.directory=directory;
    if (!this.enrollment) this.enrollment=new SnapshotEnrollment.SnapshotEnrollment({
      appId:this.app.appId,directory,pluginVersion:this.pluginVersion,
      telemetryProvider:this.telemetryProvider,
    });
    this.running=true;
    this.status('starting');
    this.timer=setInterval(() => {void this.tick();},this.intervalMs);
    // Wake soon after Obsidian layout is ready. A failure retains local archives.
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      this.onlineHandler = () => { void this.tick(); };
      window.addEventListener('online',this.onlineHandler);
    }
    void this.tick({vaultNow:true});
  }
  stop() {
    this.running=false;
    if (this.timer) clearInterval(this.timer);
    this.timer=null;
    if (this.onlineHandler && typeof window !== 'undefined')
      window.removeEventListener('online',this.onlineHandler);
    this.onlineHandler=null;
    // Never remove local archives, receipts, or in-progress backups on shutdown.
    this.status('stopped');
  }
  async captureChanged({vaultNow=false}={}) {
    const used = await directoryUsed(this.directory);
    if (used > MAX_LOCAL_BYTES) {
      this.localQuotaPaused=true;
      return; // Sending existing archives must continue even if no new capture fits.
    }
    this.localQuotaPaused=false;
    // A full Vault archive is produced when the Vault opens (and on explicit
    // manual request), never on the one-minute Recovery timer.
    this.lastVaultError=null;
    if (vaultNow || this.vaultInitialCapturePending) {
      try {
        const currentVault=vaultFingerprint(this.core,this.app);
        if (currentVault !== this.vaultLast) {
          await this.core.captureLocal(this.app,'vault',{directory:this.directory});
          this.vaultLast=currentVault;
        }
        this.vaultInitialCapturePending=false;
      } catch (error) {
        // A failed current-Vault capture must not block Recovery deltas or
        // retrying already queued uploads. Retry the Vault on a later tick.
        this.vaultInitialCapturePending=true;
        this.lastVaultError=String(error?.message || error).slice(0,240);
      }
    }
    // File Recovery may not yet be ready after startup. Vault capture is independent.
    this.lastRecoveryError=null;
    try {
      // Scan the current Vault's native-document File Recovery only. Persist
      // deduplication identities locally and archive just newly seen records.
      // Never use the unscoped recovery-incremental forensic export for upload.
      const result=await this.core.captureLocal(this.app,'recovery',{
        directory:this.directory,incremental:true,storage:'auto',
      });
      this.recoveryStorage=result?.recovery_storage || null;
      if(result?.recovery_warning) this.lastRecoveryError=result.recovery_warning;
    } catch (error) {
      // Do not silently report a complete backup when the source is unavailable.
      this.lastRecoveryError=String(error?.message || error).slice(0,240);
    }
  }
  async uploadWithToken(filename,timeout=120000,attempts=2,initialCredentials=null) {
    const latestVault=path.basename(filename).startsWith('learning-coach-vault-');
    const scoped=path.basename(filename).startsWith('learning-coach-scoped-recovery-');
    const send=async(credentials,n)=>{
      const upload=receiptStore=>this.uploader.uploadArchive({
        endpoint:ENDPOINT,token:credentials.token,
        filename,appId:this.app.appId,directory:this.directory,attempts:n,timeout,
        latestVault,receiptStore,
      });
      // A migrated ledger will refuse to upload an uncommitted or corrupt
      // Recovery archive. Legacy JSON installations keep their old protocol.
      const receipt=await (scoped&&this.core.withRecoveryReceiptStore?
        this.core.withRecoveryReceiptStore(this.app.appId,this.directory,filename,credentials.client_id,upload):upload(null));
      return {...receipt,client_id:credentials.client_id};
    };
    let credentials=initialCredentials||await this.enrollment.credential();
    try {return await send(credentials,attempts);}
    catch(error) {
      if(!/http_401/.test(String(error?.message||error))) throw error;
      credentials=await this.enrollment.credential({force:true});
      return send(credentials,1);
    }
  }
  async uploadPending() {
    const archives=(await this.uploader.listArchives(this.directory))
      .filter(a=>SnapshotQueue.NAME.test(a.name)).sort((a,b)=>a.modified-b.modified);
    let credentials=null;
    if(this.queueStore){
      await this.queueStore.reconcile(archives);
      this.ackedNames.clear();
      credentials=await this.enrollment.credential();
      this.queueClient=credentials.client_id;
      for(const a of archives)if(this.queueStore.confirmed(a.name,this.queueClient,ENDPOINT))this.ackedNames.add(a.name);
    }
    let uploaded=0;
    const errors=[];
    // Never allow an older queued full Vault image to replace a newer one.
    const newestVault=archives.filter(a=>a.name.startsWith('learning-coach-vault-'))
      .sort((a,b)=>b.modified-a.modified || b.name.localeCompare(a.name))[0];
    // If cleanup of old Vaults was interrupted, re-confirm the newest before
    // deleting them, even when its cached receipt is still fresh.
    if(newestVault&&archives.some(a=>a.name.startsWith('learning-coach-vault-')&&a.name!==newestVault.name))this.ackedNames.delete(newestVault.name);
    const queue=[
      ...(newestVault ? [newestVault] : []),
      ...archives.filter(a=>!a.name.startsWith('learning-coach-vault-')),
    ];
    // Prioritize the one current Vault, then append-only Recovery deltas.
    for (const archive of queue) {
      if (!this.running || uploaded >= MAX_UPLOADS_PER_TICK) break;
      if (this.ackedNames.has(archive.name)) continue;
      const retryAt=this.queueStore?this.queueStore.get(archive.name)?.retry_at:this.retryAfter.get(archive.name);
      if (Date.now() < (retryAt || 0)) continue;
      // The uploader verifies the exact server receipt and persists it durably.
      try {
        const receipt=await this.uploadWithToken(archive.filename,120000,2,credentials);
        credentials=null; // refresh through enrollment on subsequent sends
        if(this.queueStore){
          if(receipt.client_id!==this.queueClient){this.ackedNames.clear();this.queueClient=receipt.client_id;credentials=null;}
          await this.queueStore.ack(archive.name,receipt,ENDPOINT);
        }
        this.ackedNames.add(archive.name);
        this.retryAfter.delete(archive.name);
        uploaded++;
        this.lastUploadedAt=new Date().toISOString();
        if (archive.name === newestVault?.name) {
          // Old full Vault archives are deleted ONLY after a verified receipt
          // for the current version. Recovery history is never coalesced.
          for (const old of archives) {
            if (!old.name.startsWith('learning-coach-vault-') ||
                old.name === archive.name) continue;
            // Persist retirement only after deletion; a crash is conservatively
            // visible as a missing row, never as an acknowledged new archive.
            await fsp.unlink(old.filename);
            this.queueStore?.removed(old.name);
            this.ackedNames.delete(old.name);
            this.retryAfter.delete(old.name);
          }
        }
      } catch (error) {
        const errorText=String(error?.message || error).slice(0,100);
        const permanent=/rejected_http_(401|403|413|422)|snapshot_hash_conflict/.test(errorText);
        const retryAt=Date.now()+(permanent?15*60*1000:2*60*1000);
        if(this.queueStore)this.queueStore.fail(archive.name,retryAt);
        else this.retryAfter.set(archive.name,retryAt);
        errors.push(archive.name.split('-')[2] + ': ' + errorText);
        if (errors.length >= MAX_UPLOADS_PER_TICK) break;
      }
    }
    if (errors.length) throw new Error('team_backup_upload_pending:' + errors.slice(0,3).join(';'));
    return uploaded;
  }
  async pruneConfirmedArchives(now = Date.now()) {
    // 30-day local history. Only prune a previously confirmed upload; do not
    // touch pending/failed archives even when disk is full.
    const archives=(await this.uploader.listArchives(this.directory)).filter(a=>SnapshotQueue.NAME.test(a.name));
    let removed=0;
    for (const archive of archives) {
      if (!this.ackedNames.has(archive.name)) continue;
      // The scoped incremental index requires its append-only source batches:
      // never prune these automatically or the dedupe ledger would fail closed.
      if (archive.name.startsWith('learning-coach-scoped-recovery-')) continue;
      const stat=await fsp.lstat(archive.filename);
      if (!stat.isFile() || stat.isSymbolicLink() ||
          now - stat.mtimeMs < LOCAL_RETENTION_MS) continue;
      // Revalidate the server immediately before pruning the last local copy.
      // The uploader's durable receipt can no longer be trusted if the server
      // has subsequently lost or evicted its stored archive.
      try {
        await this.uploadWithToken(archive.filename,30000,1);
      } catch (error) {
        // Keep the local copy for retry. Storage back-pressure is preferable
        // to deleting the only surviving historical backup.
        continue;
      }
      await fsp.unlink(archive.filename);
      this.queueStore?.removed(archive.name);
      this.ackedNames.delete(archive.name);
      removed++;
    }
    return removed;
  }
  async reportOperationalStatus() {
    if (!this.running || !this.directory || !this.enrollment) return;
    const now=Date.now();
    if (now-this.lastStatusReportAt < 5*60*1000) return;
    // Server only receives counts/state, never file names, paths, contents,
    // vault details, exceptions, or Telemetry credentials.
    const all=await this.uploader.listArchives(this.directory);
    const pending_count=this.queueStore?this.queueStore.pendingCount(this.queueClient,ENDPOINT):all.filter(a=>SnapshotQueue.NAME.test(a.name)&&!this.ackedNames.has(a.name)).length;
    const state=String(this.state||'retry_pending');
    if(!['starting','ok','partial_recovery_unavailable','retry_pending',
         'local_quota_paused','local_storage_error'].includes(state)) return;
    const creds=await this.enrollment.credential();
    await this.statusReporter({
      state,pending_count:Math.min(pending_count,100000),
      last_ack_utc:this.lastUploadedAt || null,
    },creds.token);
    this.lastStatusReportAt=now;
  }
  async tick({vaultNow=false}={}) {
    if (!this.running || this.busy) return;
    this.busy=true;
    try {
      this.queueStore=await this.queueFactory(this.directory,this.app.appId);
      const manager=this.performanceManager;
      const run=(label,fn)=>manager?manager.measure(label,fn):fn();
      // Recovery and initial/manual vault capture keep their original schedule.
      await run('snapshot_capture',()=>this.captureChanged({vaultNow}));
      let uploadError=null;
      try {
        if(manager&&!vaultNow)await manager.waitForBackground({cancelled:()=>!this.running});
        if(this.running)await run('snapshot_upload',()=>this.uploadPending());
      }
      catch (error) { uploadError=error; }
      if(this.running)await run('snapshot_cleanup',()=>this.pruneConfirmedArchives());
      const pending=this.queueStore?.pendingCount(this.queueClient,ENDPOINT)||0;
      if (uploadError || this.lastVaultError || pending)
        this.status('retry_pending',uploadError || new Error(this.lastVaultError?'vault_capture_pending:'+this.lastVaultError:'snapshot_queue_pending:'+pending));
      else if (this.localQuotaPaused) this.status('local_quota_paused',new Error('Private 2GiB archive cap reached; confirmed uploads continue, pending files retained.'));
      else this.status(this.lastRecoveryError ? 'partial_recovery_unavailable' : 'ok',
        this.lastRecoveryError ? new Error(this.lastRecoveryError) : null);
    } catch (error) {
      this.status('retry_pending',error);
    } finally {
      // Keep the queue connection and busy guard until status completes.
      try {await this.reportOperationalStatus();}
      catch (_) { /* Best-effort heartbeat; next tick retries. */ }
      finally {try{this.queueStore?.close();}finally{this.queueStore=null;this.busy=false;}}
    }
  }
}
module.exports = { ENDPOINT, MIN_INTERVAL_MS, MAX_LOCAL_BYTES, LOCAL_RETENTION_MS,
  privateDirectory, vaultFingerprint, recoveryFingerprint, TeamSnapshotAutoSync };

return module.exports; })();
const VaultSnapshotCore = (() => { const module = { exports: {} };
'use strict';
// Local-only, read-only Vault and core File Recovery capture.
// No outbound HTTP, fetch, Telemetry, GitHub or write-to-Vault APIs.
// Incremental collection uses a local kernel-owned loopback mutex.
const fs = require('node:fs');
const fsPromises = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');




const SCHEMA = 'learning-coach-local-snapshot-v2';
const LIMITS = Object.freeze({ maxFiles: 25000, maxFileBytes: 512 * 1024 ** 2,
  maxVaultBytes: 2 * 1024 ** 3, maxRecoveryRows: 100000,
  maxRecoveryTextBytes: 512 * 1024 ** 2 });
const CONTENT_TYPES = new Set(['vault', 'recovery', 'both', 'recovery-all', 'recovery-incremental']);
// Only first-class Obsidian documents enter normal Vault/team snapshots.
// Media attachments remain untouched in the Vault; their folder topology and links survive.
const isObsidianNativePath = value => typeof value === 'string' && /\.(?:md|canvas|base)$/i.test(value);
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const safePath = value => typeof value === 'string' && value !== '' &&
  !value.startsWith('/') && !value.includes('\\') &&
  !value.split('/').some(part => !part || part === '.' || part === '..' || part.startsWith('.'));

function validateFolderPath(value) {
  return value === '/' || value === '' || safePath(value);
}
function basePathForVault(app) {
  const adapter = app && app.vault && app.vault.adapter;
  const raw = typeof adapter?.getBasePath === 'function' ? adapter.getBasePath() : adapter?.basePath;
  if (typeof raw !== 'string' || !raw || !path.isAbsolute(raw)) {
    // On Windows, path.isAbsolute under Linux tests does not recognize Win32 paths.
    if (typeof raw !== 'string' || !path.win32.isAbsolute(raw)) {
      throw new Error('vault_absolute_path_unavailable');
    }
  }
  return raw;
}

function choosePathOps(basePath) {
  return path.win32.isAbsolute(basePath) ? path.win32 : path.posix;
}

// Check containment on the appropriate OS path grammar. No raw prefix matching.
// Unknown/relative File Recovery paths are NOT treated as belonging to this Vault.
function recoveryRelativePath(absoluteSnapshotPath, vaultBasePath, options = {}) {
  if (typeof absoluteSnapshotPath !== 'string' || !absoluteSnapshotPath ||
      typeof vaultBasePath !== 'string' || !vaultBasePath) return null;
  const p = choosePathOps(vaultBasePath);
  if (!p.isAbsolute(absoluteSnapshotPath)) {
    // Obsidian versions storing per-vault `appId-backup` databases use relative paths.
    return options.allowRelative === true && safePath(absoluteSnapshotPath) ? absoluteSnapshotPath : null;
  }
  const base = p.resolve(vaultBasePath);
  const candidate = p.resolve(absoluteSnapshotPath);
  const rel = p.relative(base, candidate);
  if (!rel || p.isAbsolute(rel) || rel === '..' || rel.startsWith('..' + p.sep)) return null;
  const normalized = rel.split(p.sep).join('/');
  return safePath(normalized) ? normalized : null;
}

function stableFileList(vault) {
  if (!vault || typeof vault.getFiles !== 'function') throw new Error('vault_api_unavailable');
  const raw = vault.getFiles();
  if (!Array.isArray(raw)) throw new Error('vault_file_list_unavailable');
  const seen = new Set();
  const files = [];
  let plannedBytes = 0;
  for (const file of raw) {
    if (!safePath(file?.path) || !isObsidianNativePath(file.path)) continue; // Hidden files and binary attachments excluded.
    if (seen.has(file.path)) throw new Error('duplicate_vault_file_path');
    seen.add(file.path);
    const size = file.stat?.size;
    if (!Number.isSafeInteger(size) || size < 0) throw new Error('invalid_vault_file_stat:' + file.path);
    if (size > LIMITS.maxFileBytes) throw new Error('file_exceeds_per_file_limit:' + file.path);
    plannedBytes += size;
    if (plannedBytes > LIMITS.maxVaultBytes) throw new Error('vault_exceeds_total_limit');
    files.push(file);
    if (files.length > LIMITS.maxFiles) throw new Error('vault_exceeds_file_count_limit');
  }
  files.sort((a, b) => a.path.localeCompare(b.path));
  return { files, plannedBytes };
}

function stableFolders(vault) {
  const raw = typeof vault.getAllFolders === 'function' ? vault.getAllFolders(false) :
    typeof vault.getAllLoadedFiles === 'function' ?
      vault.getAllLoadedFiles().filter(f => Array.isArray(f?.children)) : [];
  if (!Array.isArray(raw)) throw new Error('vault_folder_list_unavailable');
  return [...new Set(raw.map(f => f.path).filter(validateFolderPath))]
    .filter(Boolean).sort((a, b) => a.localeCompare(b));
}

function inspectVault(app) {
  const {files, plannedBytes} = stableFileList(app.vault);
  const folders = stableFolders(app.vault);
  return { files: files.length, folders: folders.length, planned_bytes: plannedBytes,
    scope: 'obsidian_native_md_canvas_base_and_visible_folders' };
}

function requestToPromise(req) {
  if (req && typeof req.then === 'function') return req;
  if (req && typeof req === 'object' && 'onsuccess' in req && 'onerror' in req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('indexeddb_request_failed'));
    });
  }
  throw new Error('unsupported_indexeddb_request');
}

async function readCoreRecovery(app) {
  const core = app?.internalPlugins?.plugins?.['file-recovery'];
  if (!core?.instance) throw new Error('core_file_recovery_not_enabled');
  const db = await core.instance.db;
  if (!db || typeof db.transaction !== 'function') throw new Error('core_file_recovery_db_unavailable');
  let transaction;
  let store;
  try {
    transaction = db.transaction('backups', 'readonly');
    store = transaction?.store || transaction?.objectStore?.('backups');
  } catch (error) {
    throw new Error('unsupported_core_recovery_schema:' + String(error?.message || error));
  }
  if (!store || typeof store.getAll !== 'function') throw new Error('unsupported_core_recovery_store');
  const rows = await requestToPromise(store.getAll());
  if (!Array.isArray(rows)) throw new Error('core_recovery_not_an_array');
  if (rows.length > LIMITS.maxRecoveryRows) throw new Error('recovery_exceeds_record_limit');
  return rows;
}

function inspectRecoveryRows(rows, vaultBasePath, options = {}) {
  if (!Array.isArray(rows)) throw new Error('recovery_rows_must_be_array');
  let included = 0, foreign = 0, unsupported = 0, ambiguous = 0, bytes = 0, ignoredNonNative = 0;
  let minTs = null, maxTs = null;
  const selected = [];
  const paths = new Set();
  for (const row of rows) {
    // Scoped recovery is a history of Obsidian documents, not attachment payloads.
    // Explicit local recovery-all/incremental forensics remain intentionally unfiltered.
    if (typeof row?.path === 'string' && !isObsidianNativePath(row.path)) {
      ignoredNonNative++;
      continue;
    }
    if (!row || typeof row !== 'object' || Array.isArray(row) ||
      typeof row.path !== 'string' || !Number.isFinite(row.ts) ||
      typeof row.data !== 'string') {
      unsupported++;
      continue;
    }
    const p = choosePathOps(vaultBasePath);
    if (!p.isAbsolute(row.path) && !options.allowRelative) {
      ambiguous++;
      continue;
    }
    const rel = recoveryRelativePath(row.path, vaultBasePath, options);
    if (!rel) { foreign++; continue; }
    const size = Buffer.byteLength(row.data, 'utf8');
    bytes += size;
    if (bytes > LIMITS.maxRecoveryTextBytes) throw new Error('recovery_exceeds_text_size_limit');
    included++;
    paths.add(rel);
    minTs = minTs === null ? row.ts : Math.min(minTs, row.ts);
    maxTs = maxTs === null ? row.ts : Math.max(maxTs, row.ts);
    selected.push({ row, relativePath: rel });
  }
  return { selected, stats: {
    total_records: rows.length, included, ignored_non_native_records: ignoredNonNative,
    excluded_outside_vault_or_hidden: foreign,
    unsupported, ambiguous_unscoped_relative_paths: ambiguous,
    distinct_paths: paths.size, text_bytes: bytes,
    first_timestamp: minTs, last_timestamp: maxTs,
    path_scope: options.allowRelative ? 'per_vault_database_and_absolute_scoped_paths' : 'absolute_scoped_paths_only'
  }};
}


// Local-only diagnostics: expose paths only inside the user's Obsidian UI, never
// in telemetry, GitHub, the server, or an automatic console log.
async function diagnoseRecoveryPaths(app) {
  const rows = await readCoreRecovery(app);
  const base = basePathForVault(app);
  const db = await app?.internalPlugins?.plugins?.['file-recovery']?.instance?.db;
  const allowRelative = await perVaultRecoveryDatabaseConfirmed(app);
  const stats = inspectRecoveryRows(rows, base, { allowRelative }).stats;
  const entries = rows.map(row => {
    if (!row || typeof row !== 'object' || Array.isArray(row) ||
        typeof row.path !== 'string' || !Number.isFinite(row.ts) ||
        typeof row.data !== 'string') {
      return { path: null, classification: 'unsupported_record' };
    }
    const rel = recoveryRelativePath(row.path, base, { allowRelative });
    if (rel) return { path: row.path, classification: 'current_vault' };
    const p = choosePathOps(base);
    if (!p.isAbsolute(row.path))
      return { path: row.path, classification: 'relative_path_not_verified' };
    const rawRelative = p.relative(p.resolve(base), p.resolve(row.path));
    if (rawRelative && !p.isAbsolute(rawRelative) && rawRelative !== '..' &&
        !rawRelative.startsWith('..' + p.sep) && !safePath(rawRelative.split(p.sep).join('/')))
      return { path: row.path, classification: 'hidden_or_unsafe_path' };
    return { path: row.path, classification: 'different_or_historical_vault_path' };
  });
  return { base_path: base, database_name: typeof db?.name === 'string' ? db.name : '<unavailable>',
    per_vault_database_confirmed: allowRelative, stats, entries };
}

// A separately available LOCAL ONLY rescue export. Unlike the
// normal 'recovery' mode, it includes records outside the current Vault path.
// Each record retains its original absolute path and a classification; no path
// is silently remapped to the open Vault.
function selectAllRecoveryRows(rows, base, options = {}) {
  const filtered = inspectRecoveryRows(rows, base, options);
  if (filtered.stats.unsupported) throw new Error('unsupported_recovery_records_export_refused');
  let totalBytes = 0;
  const selected = rows.map(row => {
    totalBytes += Buffer.byteLength(row.data, 'utf8');
    if (totalBytes > LIMITS.maxRecoveryTextBytes) throw new Error('recovery_exceeds_text_size_limit');
    const relativePath = recoveryRelativePath(row.path, base, options);
    return { row, relativePath, sourceScope: relativePath ? 'current_vault' : 'unscoped_device_history' };
  });
  return { selected, stats: {
    ...filtered.stats, included: rows.length, excluded_outside_vault_or_hidden: 0,
    ambiguous_unscoped_relative_paths: 0, text_bytes: totalBytes,
    path_scope: 'entire_accessible_file_recovery_database_local_only',
    source_current_vault: filtered.stats.included,
    source_unscoped: rows.length - filtered.stats.included,
  } };
}

async function perVaultRecoveryDatabaseConfirmed(app) {
  const db = await app?.internalPlugins?.plugins?.['file-recovery']?.instance?.db;
  return typeof db?.name === 'string' && typeof app?.appId === 'string' &&
    db.name === app.appId + '-backup';
}

async function inspectRecovery(app) {
  const rows = await readCoreRecovery(app);
  const { stats } = inspectRecoveryRows(rows, basePathForVault(app),
    { allowRelative: await perVaultRecoveryDatabaseConfirmed(app) });
  return stats;
}

async function readStableVaultFile(vault, file) {
  const before = await vault.adapter.stat(file.path);
  if (!before || !Number.isFinite(before.mtime) || !Number.isFinite(before.size))
    throw new Error('cannot_stat_file:' + file.path);
  if (before.size > LIMITS.maxFileBytes) throw new Error('file_exceeds_per_file_limit:' + file.path);
  const data = Buffer.from(await vault.readBinary(file));
  const after = await vault.adapter.stat(file.path);
  if (!after || after.mtime !== before.mtime || after.size !== before.size ||
      data.byteLength !== before.size) throw new Error('file_changed_during_capture:' + file.path);
  return { bytes: data.byteLength, sha256: hash(data), base64: data.toString('base64'),
    ctime: Number.isFinite(before.ctime) ? before.ctime : null, mtime: before.mtime };
}

function exactSerializableMetadata(record) {
  // Some Obsidian versions have additional JSON primitive metadata fields.
  // Avoid masking incompatible storage shapes as a successful exact export.
  const keys = Object.keys(record);
  for (const key of keys) {
    const item = record[key];
    if (typeof item === 'function' || typeof item === 'symbol' || typeof item === 'bigint' ||
        item === undefined) throw new Error('unsupported_recovery_metadata_field:' + key);
  }
  let encoded;
  try { encoded = JSON.stringify(record); }
  catch { throw new Error('recovery_record_not_json_serializable'); }
  if (!encoded) throw new Error('recovery_record_not_json_serializable');
  const decoded = JSON.parse(encoded);
  if (Object.keys(decoded).length !== keys.length) throw new Error('recovery_record_metadata_loss');
  return decoded;
}

function graphSnapshotRecords(app) {
  const cache = app?.metadataCache;
  const resolved = cache?.resolvedLinks;
  const unresolved = cache?.unresolvedLinks;
  const records = [];
  for (const [kind, graph] of [['resolved', resolved], ['unresolved', unresolved]]) {
    if (!graph || typeof graph !== 'object') continue;
    for (const [source, targets] of Object.entries(graph)) {
      if (!safePath(source) || !isObsidianNativePath(source) || !targets || typeof targets !== 'object') continue;
      for (const [target, count] of Object.entries(targets)) {
        if (!Number.isFinite(count) || count <= 0) continue;
        records.push({ kind, source, target, count });
      }
    }
  }
  records.sort((a, b) => [a.kind,a.source,a.target].join('\0').localeCompare([b.kind,b.source,b.target].join('\0')));
  return records;
}

function makeExportLines(app, mode, config, summary) {
  const started = new Date().toISOString();
  const runningHash = crypto.createHash('sha256');
  const count = { files: 0, folders: 0, recovery_snapshots: 0, recovery_database_records: 0, graph_edges: 0, vault_bytes: 0, recovery_bytes: 0 };
  async function* lines() {
    function serialize(row) {
      const line = JSON.stringify(row) + '\n';
      runningHash.update(line, 'utf8');
      return line;
    }
    yield serialize({ type: 'header', schema: SCHEMA, mode, started_at_utc: started,
      vault_app_id: String(app.appId || ''),
      scope: mode === 'recovery-all' || mode === 'recovery-incremental'
        ? 'ALL locally accessible File Recovery stores including outside current Vault (explicit opt-in)'
        : 'Obsidian native .md/.canvas/.base files and visible folders (not hidden/.obsidian); File Recovery scoped to native document paths',
      format: 'gzip_compressed_jsonl',
      restrictions: LIMITS,
      obsidian_version: typeof app.getVersion === 'function' ? app.getVersion() : (app.version || null),
      recovery_stats: config.recovery?.stats || null,
      recovery_database: config.recovery?.database?.metadata || null,
      recovery_settings: config.recovery?.settings || null,
      recovery_incremental: config.recovery?.incremental || null });
    if (config.vault) {
      for (const folder of config.vault.folders) {
        count.folders++;
        yield serialize({ type: 'folder', path: folder });
      }
      for (const file of config.vault.files) {
        const record = await readStableVaultFile(app.vault, file);
        count.files++;
        count.vault_bytes += record.bytes;
        if (count.vault_bytes > LIMITS.maxVaultBytes) throw new Error('vault_exceeds_total_limit');
        yield serialize({ type: 'file', path: file.path, ...record });
      }
      const currentPaths = stableFileList(app.vault).files.map(f => f.path);
      if (currentPaths.join('\0') !== config.vault.files.map(f=>f.path).join('\0'))
        throw new Error('vault_files_changed_during_capture');
      for (const edge of graphSnapshotRecords(app)) {
        count.graph_edges++;
        yield serialize({ type: 'graph_edge', ...edge, source_tag: 'obsidian_metadata_cache' });
      }
    }
    if (config.recovery) {
      if (mode !== 'recovery-all' && mode !== 'recovery-incremental' && config.recovery.stats.unsupported) throw new Error('unsupported_recovery_records_export_refused');
      for (const { row, relativePath, rawOnly } of config.recovery.selected) {
        const entry = config.recovery.entryByValue.get(row);
        if (!entry) throw new Error('file_recovery_cursor_entry_missing');
        const structured = await RecoveryForensics.encodeStructured(row);
        const structuredHash = hash(Buffer.from(JSON.stringify(structured), 'utf8'));
        const key = await RecoveryForensics.encodeStructured(entry.key);
        const primaryKey = await RecoveryForensics.encodeStructured(entry.primaryKey);
        count.recovery_bytes += Buffer.byteLength(JSON.stringify(structured), 'utf8');
        if (count.recovery_bytes > RecoveryForensics.MAX_ENCODED_BYTES)
          throw new Error('file_recovery_export_exceeds_encoded_byte_limit');
        if (rawOnly) {
          count.recovery_database_records++;
          yield serialize({ type: 'file_recovery_database_record', store: 'backups',
            idb_key: key, idb_primary_key: primaryKey,
            idb_value: structured, idb_value_sha256: structuredHash });
          continue;
        }
        let copy, originalFormat = 'json_projection';
        try { copy = exactSerializableMetadata(row); }
        catch { copy = { path: row.path, ts: row.ts, data: row.data }; originalFormat = 'display_fields_only'; }
        count.recovery_snapshots++;
        yield serialize({ type: 'file_recovery_snapshot', relative_path: relativePath,
          source_scope: relativePath ? 'current_vault' : 'unscoped_device_history',
          idb_store: 'backups', idb_key: key, idb_primary_key: primaryKey,
          idb_value: structured, idb_value_sha256: structuredHash,
          original_format: originalFormat, original: copy,
          text_sha256: hash(Buffer.from(row.data, 'utf8')) });
      }
      for (const entry of config.recovery.database.otherRows) {
        const value = await RecoveryForensics.encodeStructured(entry.value);
        const valueHash = hash(Buffer.from(JSON.stringify(value), 'utf8'));
        const key = await RecoveryForensics.encodeStructured(entry.key);
        const primaryKey = await RecoveryForensics.encodeStructured(entry.primaryKey);
        count.recovery_bytes += Buffer.byteLength(JSON.stringify(value), 'utf8');
        if (count.recovery_bytes > RecoveryForensics.MAX_ENCODED_BYTES)
          throw new Error('file_recovery_export_exceeds_encoded_byte_limit');
        count.recovery_database_records++;
        yield serialize({ type: 'file_recovery_database_record', store: entry.store,
          idb_key: key, idb_primary_key: primaryKey,
          idb_value: value, idb_value_sha256: valueHash });
      }
    }
    summary.counts = { ...count };
    yield JSON.stringify({ type: 'footer', schema: SCHEMA, completed_at_utc: new Date().toISOString(),
      counts: count, stream_sha256: runningHash.digest('hex') }) + '\n';
  }
  return lines();
}

async function captureLocal(app, mode, options = {}) {
  if (!CONTENT_TYPES.has(mode)) throw new Error('invalid_snapshot_mode');
  // Lock a complete incremental run from scan until durable index commit.
  const scopedIncremental = mode === 'recovery' && options.incremental === true;
  const incrementalRequested = mode === 'recovery-incremental' || scopedIncremental;
  if (incrementalRequested && !options.__lockOwned) {
    const directory = options.directory || path.join(os.homedir(), 'Downloads');
    const existing = await fsPromises.stat(directory).catch(() => null);
    if (!existing?.isDirectory()) throw new Error('export_directory_missing');
    const filename = RecoveryIncremental.indexLocation(directory, app?.appId,
      { scoped: scopedIncremental });
    return RecoveryIncremental.withLock(filename, async () => {
      // Only automatic scoped Recovery opts in; a migrated scoped ledger
      // always stays on SQLite, even if an older runtime lacks node:sqlite.
      const store=scopedIncremental?await RecoverySqlite.open(filename,app.appId,{enable:options.storage==='auto'}):null;
      if(store) {
        try {
          await store.recover();
          await store.auditArchives();
          const result=await captureLocal(app,mode,{...options,__lockOwned:true,__ledgerFile:filename,__store:store});
          const gap=store.warning();
          if(gap)result.recovery_warning=gap;
          result.recovery_storage='sqlite';
          return result;
        } finally {store.close();}
      }
      // Recover a previous transaction even when the source IDB is unavailable.
      const recovered=await RecoveryIncremental.recoverTransaction(filename,app.appId,{scoped:scopedIncremental});
      const result=await captureLocal(app, mode,
        { ...options, __lockOwned: true, __ledgerFile: filename });
      const gap=await RecoveryIncremental.coverageWarning(filename,app.appId,{scoped:scopedIncremental});
      if(gap) result.recovery_warning=gap;
      else if(recovered==='incomplete_preserved') result.recovery_warning='interrupted_partial_preserved_all_intended_records_recovered';
      result.recovery_storage='json';
      return result;
    });
  }
  const vault = app?.vault;
  if (!vault || (mode === 'vault' || mode === 'both') &&
      (typeof vault.readBinary !== 'function' || !vault.adapter?.stat))
    throw new Error('vault_binary_read_unavailable');
  const config = {};
  if (mode === 'vault' || mode === 'both') {
    const { files, plannedBytes } = stableFileList(vault);
    config.vault = { files, folders: stableFolders(vault), plannedBytes };
  }
  if (mode !== 'vault') {
    const includeOtherStores = mode === 'recovery-all' || mode === 'recovery-incremental';
    const database = await RecoveryForensics.scanDatabase(app, { includeOtherStores });
    let incremental = null;
    if (scopedIncremental) {
      // Automatic uploads must be limited to native documents in this Vault.
      // The separate local-only forensic incremental mode remains unscoped.
      const rows = database.backupRows.map(entry => entry.value);
      const selected = inspectRecoveryRows(rows, basePathForVault(app),
        { allowRelative: await perVaultRecoveryDatabaseConfirmed(app) });
      if (selected.stats.unsupported || selected.stats.ambiguous_unscoped_relative_paths)
        throw new Error('automatic_scoped_recovery_records_unverifiable');
      const allowed = new Set(selected.selected.map(entry => entry.row));
      database.backupRows = database.backupRows.filter(entry => allowed.has(entry.value));
      database.otherRows = [];
    }
    if (incrementalRequested) {
      const ledger = options.__store?null:await RecoveryIncremental.readIndex(options.__ledgerFile,
        app.appId, { scoped: scopedIncremental });
      const plan = options.__store?await options.__store.plan(database):await RecoveryIncremental.plan(database, ledger);
      incremental = { ledger, pending: plan.pending, scanned: plan.inspected,
        skipped: plan.alreadyArchived, added: plan.pending.length };
      if (!plan.pending.length) return { mode, file: null, already_captured: true,
        scanned_records: plan.inspected, skipped_records: plan.alreadyArchived, new_records: 0,
        counts: {files:0, folders:0, recovery_snapshots:0, recovery_database_records:0,
          graph_edges:0, vault_bytes:0, recovery_bytes:0} };
    }
    const base = basePathForVault(app);
    const recoveryOptions = { allowRelative: await perVaultRecoveryDatabaseConfirmed(app) };
    if (incremental) {
      const additions = new Set(incremental.pending.map(x => x.row));
      database.backupRows = database.backupRows.filter(row => additions.has(row));
      database.otherRows = database.otherRows.filter(row => additions.has(row));
    }
    const rows = database.backupRows.map(entry => entry.value);
    const entryByValue = new Map(database.backupRows.map(entry => [entry.value, entry]));
    let selected;
    let stats;
    if (includeOtherStores) {
      // Full-database mode never drops unclassified backup values or other stores.
      const compatible = rows.filter(row => row && typeof row === 'object' && !Array.isArray(row) &&
        typeof row.path === 'string' && Number.isFinite(row.ts) && typeof row.data === 'string');
      const classified = selectAllRecoveryRows(compatible, base, recoveryOptions);
      const compatibleSet = new Set(compatible);
      selected = rows.map(row => compatibleSet.has(row)
        ? classified.selected.find(x => x.row === row)
        : { row, relativePath: null, rawOnly: true });
      stats = { ...classified.stats, total_records: rows.length,
        included: rows.length, unsupported: rows.length - compatible.length,
        database_other_store_records: database.otherRows.length };
    } else {
      const selection = inspectRecoveryRows(rows, base, recoveryOptions);
      selected = selection.selected;
      stats = selection.stats;
      if (stats.unsupported) throw new Error('unsupported_recovery_records_export_refused');
      if (stats.ambiguous_unscoped_relative_paths)
        throw new Error('relative_recovery_paths_cannot_be_attributed_to_current_vault');
    }
    config.recovery = { selected, stats, entryByValue, database,
      incremental: incremental ? { scanned_records: incremental.scanned,
        skipped_archived_records: incremental.skipped,
        new_records: incremental.added,
        identity: 'sha256(database_name,store,structured_primary_key,sha256(structured_value))',
        scope: scopedIncremental ? 'current_vault_native_recovery' : 'all_recovery_stores_local_only',
        index_schema: RecoveryIncremental.SCHEMA, full_database_scanned: !scopedIncremental } : null,
      settings: RecoveryForensics.inspectRecoverySettings(app) };
    if (incremental) config.incrementalPlan = incremental;
  }
  const directory = options.directory || path.join(os.homedir(), 'Downloads');
  const stat = await fsPromises.stat(directory).catch(() => null);
  if (!stat?.isDirectory()) throw new Error('export_directory_missing');
  const filename = 'learning-coach-' + (scopedIncremental ? 'scoped-recovery' : mode) + '-' + new Date().toISOString().replace(/[:.]/g, '-') +
    '-' + crypto.randomBytes(6).toString('hex') + '.jsonl.gz';
  const output = path.join(directory, filename);
  const temp = output + '.partial';
  const summary = { mode, counts: null, file: output };
  try {
    if (config.incrementalPlan) {
      if(options.__store) await options.__store.begin(config.incrementalPlan.pending,output);
      else await RecoveryIncremental.beginTransaction(
        options.__ledgerFile,config.incrementalPlan.ledger,config.incrementalPlan.pending,output,
        {scoped:scopedIncremental});
    }
    const input = Readable.from(makeExportLines(app, mode, config, summary), { encoding: 'utf8' });
    const zip = zlib.createGzip({ level: 6 });
    await pipeline(input, zip, fs.createWriteStream(temp, { flags: 'wx', mode: 0o600 }));
    if(config.incrementalPlan) await RecoveryIncremental.syncFile(temp);
    await fsPromises.rename(temp, output);
    if(config.incrementalPlan) await RecoveryIncremental.syncDirectory(directory);
    const compressedInfo = await fsPromises.stat(output);
    const archiveHash = crypto.createHash('sha256');
    for await (const chunk of fs.createReadStream(output)) archiveHash.update(chunk);
    const archive = { ...summary, compressed_bytes: compressedInfo.size,
      compressed_sha256: archiveHash.digest('hex'),
      excluded_recovery_records: config.recovery?.stats.excluded_outside_vault_or_hidden || 0 };
    if (config.incrementalPlan) {
      // Commit only after the archive is durable. The journal allows the next
      // run to replay this exact batch without consulting expired IDB history.
      if(options.__store) await options.__store.commit(archive);
      else {
        await RecoveryIncremental.commit(options.__ledgerFile, config.incrementalPlan.ledger,
          config.incrementalPlan.pending, archive);
        await RecoveryIncremental.finishTransaction(options.__ledgerFile);
      }
      archive.new_records = config.incrementalPlan.added;
      archive.skipped_records = config.incrementalPlan.skipped;
      archive.scanned_records = config.incrementalPlan.scanned;
    }
    return archive;
  } catch (error) {
    // Incremental intent and any partial bytes survive failures for replay.
    if(!config.incrementalPlan) await fsPromises.unlink(temp).catch(() => {});
    throw error;
  }
}

async function withRecoveryReceiptStore(appId,directory,filename,clientId,work){
  const index=RecoveryIncremental.indexLocation(directory,appId,{scoped:true});
  return RecoverySqlite.withReceiptStore(index,appId,filename,clientId,work);
}
module.exports = {
  withRecoveryReceiptStore, SCHEMA, LIMITS, safePath, isObsidianNativePath, recoveryRelativePath, stableFileList, stableFolders,
  inspectVault, readCoreRecovery, inspectRecoveryRows, inspectRecovery, diagnoseRecoveryPaths, selectAllRecoveryRows, perVaultRecoveryDatabaseConfirmed,
  readStableVaultFile, graphSnapshotRecords, captureLocal, RecoveryForensics, RecoveryIncremental,
};

return module.exports; })();
// ---- 96-snapshot-ui.js ----
// Local and unattended team snapshots. Uses the independently tested core and queue.
class VaultSnapshotManager {
  constructor(plugin) {
    this.plugin = plugin;
    this.busy = false;
    this.autoState={state:'starting',lastError:null,lastUploadedAt:null};
    this.autoStatusBar=null;
    this.autoBackup=new TeamSnapshotAuto.TeamSnapshotAutoSync({
      app:plugin.app, pluginId:plugin.manifest.id, pluginVersion:plugin.manifest.version,
      core:VaultSnapshotCore,uploader:SnapshotUploader,performanceManager:plugin.performanceManager,
      // Resolve lazily: Telemetry initializes later during plugin.onload().
      // Snapshot never re-enrolls or replaces the Telemetry installation ID.
      telemetryProvider:async ({withToken=false}={})=>{
        const telemetry=plugin.telemetry || plugin.researchRecorder?.telemetry;
        if (!telemetry?.settings) throw new Error('telemetry_identity_not_ready');
        let token=null;
        if (withToken) token=await telemetry.ensureUploadCredential();
        const st=telemetry.settings;
        return {
          install_id:String(st.deviceId || ''),
          client_id:String(st.uploadClientId || ''),
          participant_id:String(st.participantId || ''),
          token,
        };
      },
      onStatus:value=>{
        this.autoState=value;
        this.refreshAutoStatusBar();
      },
    });
  }
  async startAutomatic() {
    await this.autoBackup.start();
  }
  stopAutomatic() {
    this.autoBackup.stop();
  }
  refreshAutoStatusBar() {
    if (!this.autoStatusBar) return;
    const status=this.autoState?.state || 'starting';
    const text={
      starting:'LC Backup: ...',
      ok:'LC Backup: ✓',
      partial_recovery_unavailable:'LC Backup: Vault ✓ / Recovery !',
      retry_pending:'LC Backup: ارسال در صف',
      local_quota_paused:'LC Backup: فضای محلی پر',
      enrollment_retry:'LC Backup: اتصال/ثبت‌نام در صف',
      local_storage_error:'LC Backup: خطای پوشه',
      stopped:'LC Backup: متوقف',
    };
    this.autoStatusBar.setText(text[status] || 'LC Backup: ' + status);
    this.autoStatusBar.setAttribute('title',this.autoState?.lastError || text[status] || status);
  }
  register() {
    this.autoStatusBar=this.plugin.addStatusBarItem?.() || null;
    this.refreshAutoStatusBar();
    this.plugin.addCommand({id:'team-autobackup-status',
      name:'وضعیت مشترک Telemetry و Snapshot',
      callback:()=>{
        const state=this.autoState || {};
        const tm=this.plugin.telemetry;
        const tstatus=tm?.isLogging ? 'فعال' :
          tm?.settings?.uploadToken ? 'ثبت‌شده، غیرفعال' : 'هنوز ثبت‌نام نشده';
        const shared=String(tm?.settings?.uploadClientId || 'ثبت‌نام نشده');
        new Notice('Telemetry: '+tstatus+' | Snapshot: '+String(state.state || 'نامشخص')+
          ' | شناسه مشترک: '+shared+
          (state.recoveryStorage ? ' | Recovery storage: '+state.recoveryStorage : '')+
          (state.lastError ? ' | خطا: ' + state.lastError : '') +
          (state.lastUploadedAt ? ' | آخرین رسید: ' + state.lastUploadedAt : ''),16000);
      },
    });
    // The settings page stays uncluttered. Keep manual retry available
    // from Obsidian's Command Palette instead of rendering a settings button.
    this.plugin.addCommand({
      id:'team-autobackup-sync-now',
      name:'همگام‌سازی اکنون (Vault و Recovery)',
      callback:()=>void this.syncNow(),
    });
    const modes = [
      ['vault', 'گرفتن Snapshot فایل‌های بومی Obsidian و پوشه‌ها (فقط روی دستگاه)'],
      ['recovery', 'استخراج نسخه‌های واقعی File Recovery (فقط روی دستگاه)'],
      ['both', 'خروجی مشترک Vault و File Recovery (فقط روی دستگاه)'],
    ];
    this.plugin.addCommand({ id: 'inspect-vault-snapshot', name: 'مشاهده آمار Vault بدون خواندن محتوا', callback: () => void this.inspect('vault') });
    this.plugin.addCommand({ id: 'inspect-core-file-recovery', name: 'مشاهده آمار File Recovery بدون خروجی', callback: () => void this.inspect('recovery') });
    this.plugin.addCommand({ id: 'diagnose-core-file-recovery-paths', name: 'تشخیص مسیر Snapshotهای File Recovery روی دستگاه', callback: () => void this.diagnoseRecovery() });
    this.plugin.addCommand({ id: 'capture-local-recovery-incremental', name: 'آرشیو افزایشی محلی File Recovery', callback: () => void this.exportLocal('recovery-incremental') });
    this.plugin.addCommand({ id: 'capture-local-recovery-all', name: 'خروجی کامل محلی File Recovery دستگاه', callback: () => void this.exportLocal('recovery-all') });
    for (const [mode, name] of modes) {
      this.plugin.addCommand({ id: 'capture-local-' + mode, name,
        callback: () => void this.exportLocal(mode) });
    }
  }
  async syncNow() {
    if (!this.autoBackup.running) {
      new Notice('پشتیبان‌گیری خودکار آماده نیست. وضعیت را با دستور «وضعیت مشترک Telemetry و Snapshot» بررسی کن.', 8000);
      return;
    }
    if (this.autoBackup.busy) {
      new Notice('پشتیبان‌گیری یا ارسال قبلاً در حال اجراست؛ پس از پایان دوباره وضعیت را بررسی کن.', 7000);
      return;
    }
    new Notice('بررسی تغییرات Vault و صف Snapshot آغاز شد...', 5000);
    try {
      await this.autoBackup.tick({vaultNow:true});
      const latest=this.autoState || {};
      const names={
        starting:'در حال راه‌اندازی',
        ok:'ثبت و ارسال خودکار فعال است',
        partial_recovery_unavailable:'Vault فعال است اما File Recovery در دسترس نیست',
        retry_pending:'ارسال یا آرشیوگیری ناموفق است؛ دوباره تلاش می‌شود',
        local_quota_paused:'فضای صف محلی به سقف رسیده است',
        local_storage_error:'پوشهٔ پشتیبان محلی در دسترس نیست',
        stopped:'متوقف',
      };
      const label=names[latest.state] || latest.state || 'نامشخص';
      const receipt=latest.lastUploadedAt
        ? ' | آخرین رسید سرور: '+latest.lastUploadedAt
        : ' | هنوز رسید آپلود ثبت نشده است';
      // An OK cycle may have found no new data. Never imply fresh upload.
      new Notice('نتیجه بررسی Snapshot: '+label+receipt, 12000);
    } catch (error) {
      console.error('[Vault Snapshot] Manual sync failed:',error);
      new Notice('اجرای دستی Snapshot با خطا مواجه شد. از دستور «وضعیت مشترک Telemetry و Snapshot» خطا را بررسی کن.',10000);
    }
  }
  async inspect(mode) {
    if (this.busy) { new Notice('صبر کن تا عملیات فعلی پایان یابد.'); return; }
    try {
      if (mode === 'vault') {
        const result = VaultSnapshotCore.inspectVault(this.plugin.app);
        new Notice(`Vault: ${result.files} فایل، ${result.folders} پوشه، ${result.planned_bytes} بایت. هیچ محتوایی صادر نشد.`, 14000);
      } else {
        const result = await VaultSnapshotCore.inspectRecovery(this.plugin.app);
        new Notice(`File Recovery: ${result.included} نسخه در این Vault، ${result.excluded_outside_vault_or_hidden} خارج از محدوده، ${result.unsupported} ناسازگار، ${result.ambiguous_unscoped_relative_paths} با مسیر نامطمئن. هیچ خروجی صادر نشد.`, 16000);
      }
    } catch (error) {
      console.error('[Vault Snapshot] Inspection failed:', error);
      new Notice('بررسی ناموفق بود: ' + String(error?.message || error), 18000);
    }
  }
  async diagnoseRecovery() {
    if (this.busy) { new Notice('یک عملیات دیگر در حال اجراست.'); return; }
    try {
      const result = await VaultSnapshotCore.diagnoseRecoveryPaths(this.plugin.app);
      const modal = new Modal(this.plugin.app);
      modal.titleEl.setText('تشخیص محلی مسیرهای File Recovery');
      modal.contentEl.createEl('p', { text: 'فقط مسیرها و دلیل طبقه‌بندی نمایش داده می‌شوند؛ متن Snapshotها خوانده شده ولی نمایش، ذخیره یا ارسال نمی‌شود. مسیرهای این پنجره ممکن است خصوصی باشند.' });
      modal.contentEl.createEl('p', { text: 'مسیر Vault فعلی: ' + result.base_path });
      modal.contentEl.createEl('p', { text: 'پایگاه داده: ' + result.database_name + ' | پایگاه مختص این Vault: ' + (result.per_vault_database_confirmed ? 'بله' : 'خیر / نامشخص') });
      const summary = result.stats;
      modal.contentEl.createEl('p', { text: `کل: ${summary.total_records}، در Vault فعلی: ${summary.included}، خارج/مخفی: ${summary.excluded_outside_vault_or_hidden}، مسیر نامطمئن: ${summary.ambiguous_unscoped_relative_paths}` });
      const list = modal.contentEl.createEl('div');
      list.style.maxHeight = '40vh';
      list.style.overflow = 'auto';
      for (const entry of result.entries.slice(0, 100)) {
        const item = list.createEl('p');
        item.createEl('strong', { text: entry.classification + ': ' });
        item.createEl('code', { text: entry.path || '<unsupported>' });
      }
      if (result.entries.length > 100) list.createEl('p', { text: 'فقط ۱۰۰ مسیر اول نمایش داده شده‌اند.' });
      new Setting(modal.contentEl).addButton(b => b.setButtonText('بستن').onClick(() => modal.close()));
      modal.open();
    } catch (error) {
      console.error('[Vault Snapshot] Recovery path diagnosis failed:', String(error?.message || error));
      new Notice('تشخیص مسیر ناموفق بود: ' + String(error?.message || error), 14000);
    }
  }
  async exportLocal(mode) {
    if (this.busy) {
      new Notice('یک عملیات خروجی در حال انجام است.');
      return;
    }
    if (this.plugin.unloading) return;
    this.busy = true;
    new Notice('در حال خواندن فقط‌خواندنی و ایجاد آرشیو محلی؛ فایل‌های Vault تغییر نخواهند کرد.', 7000);
    try {
      const result = await VaultSnapshotCore.captureLocal(this.plugin.app, mode);
      if (result.already_captured) {
        new Notice(`رکورد جدیدی نیست؛ ${result.scanned_records} رکورد بررسی شد. خروجی تکراری ساخته نشد.`, 14000);
        return;
      }
      const detail = `Snapshot ذخیره شد: ${result.counts.files} فایل، ${result.counts.recovery_snapshots} نسخه بازیابی، ${result.counts.recovery_database_records} رکورد دیتابیس، ${result.compressed_bytes} بایت فشرده. پوشه Downloads.`;
      console.info('[Vault Snapshot] Local export completed. File:', result.file,
        'SHA-256:', result.compressed_sha256, 'Counts:', result.counts,
        'Excluded other-vault/hidden File Recovery records:', result.excluded_recovery_records);
      new Notice(detail, 18000);
    } catch (error) {
      console.error('[Vault Snapshot] Local export failed; no partial output retained:', error);
      new Notice('خروجی ناموفق بود، داده‌ها تغییر نکردند: ' + String(error?.message || error), 18000);
    } finally {
      this.busy = false;
    }
  }



  // Settings intentionally stays clean. Local forensic tools and manual
  // sync are still available via Command Palette; automated backup remains
  // active through startAutomatic() and the LC Backup status bar.
  renderSettings(_containerEl) {
    // No Snapshot settings panels.
  }
}
// ---- 99-export.js ----
module.exports = MarkdownLearningCoachV5Plugin;
